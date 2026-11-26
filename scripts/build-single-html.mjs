import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BROWSER_DIST_DIR = path.join(ROOT_DIR, 'dist', 'app', 'browser');
const STANDALONE_DIR = path.join(ROOT_DIR, 'dist', 'standalone');

const MIME_BY_EXT = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
}

function toDataUri(filePath) {
  const bytes = fs.readFileSync(filePath);
  return `data:${getMimeType(filePath)};base64,${bytes.toString('base64')}`;
}

function inlineCssAssets(cssText, cssFileDir, browserDir) {
  return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (full, _quote, rawRef) => {
    const ref = rawRef.trim();
    if (!ref || ref.startsWith('data:') || ref.startsWith('#')) {
      return full;
    }
    if (/^https?:\/\//i.test(ref)) {
      throw new Error(`External CSS url() is forbidden in standalone build: ${ref}`);
    }
    const cleanRef = ref.split('?')[0].split('#')[0];
    const candidateFromCss = path.resolve(cssFileDir, cleanRef);
    const candidateFromRoot = path.resolve(browserDir, cleanRef.replace(/^\/+/, ''));
    const resolved = fs.existsSync(candidateFromCss)
      ? candidateFromCss
      : fs.existsSync(candidateFromRoot)
        ? candidateFromRoot
        : null;
    if (!resolved) {
      throw new Error(`Referenced CSS asset not found for inlining: ${ref}`);
    }
    return `url("${toDataUri(resolved)}")`;
  });
}

export function buildSingleHtml({
  browserDir = BROWSER_DIST_DIR,
  outDir = STANDALONE_DIR,
  outFileName = 'solubility-table.html',
} = {}) {
  const csrPath = path.join(browserDir, 'index.csr.html');
  const indexPath = path.join(browserDir, 'index.html');
  const entryHtmlPath = fs.existsSync(csrPath) ? csrPath : indexPath;

  if (!fs.existsSync(entryHtmlPath)) {
    throw new Error(
      `Browser build entry not found in ${browserDir}. Run "ng build" before build-single-html.mjs.`,
    );
  }

  let html = fs.readFileSync(entryHtmlPath, 'utf8');

  // Make base path work reliably from file:// and Electron loadFile()
  html = html.replace(/<base\s+href="\/"\s*\/?>/i, '<base href="./">');

  // Inline favicon if present
  const faviconPath = path.join(browserDir, 'favicon.ico');
  if (fs.existsSync(faviconPath)) {
    const faviconUri = toDataUri(faviconPath);
    html = html.replace(
      /<link\b[^>]*rel="icon"[^>]*href="[^"]*favicon\.ico"[^>]*>/i,
      `<link rel="icon" type="image/x-icon" href="${faviconUri}">`,
    );
  }

  // Remove <noscript><link rel="stylesheet" ...></noscript> duplicates first
  html = html.replace(/<noscript>\s*<link\b[^>]*rel="stylesheet"[^>]*>\s*<\/noscript>/gi, '');

  // Inline external stylesheet links
  html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi, (full, href) => {
    if (/^https?:\/\//i.test(href)) {
      throw new Error(`External stylesheet is forbidden in standalone build: ${href}`);
    }
    const cleanHref = href.split('?')[0].split('#')[0].replace(/^\/+/, '');
    const cssPath = path.resolve(browserDir, cleanHref);
    if (!fs.existsSync(cssPath)) {
      throw new Error(`Stylesheet file not found: ${cssPath}`);
    }
    const rawCss = fs.readFileSync(cssPath, 'utf8');
    const inlinedCss = inlineCssAssets(rawCss, path.dirname(cssPath), browserDir).replace(
      /<\/style/gi,
      '<\\/style',
    );
    return `<style>${inlinedCss}</style>`;
  });

  // Inline module and classic script tags referencing local files
  html = html.replace(
    /<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)>\s*<\/script>/gi,
    (full, beforeSrc, src, afterSrc) => {
      if (/^https?:\/\//i.test(src)) {
        throw new Error(`External script is forbidden in standalone build: ${src}`);
      }
      const cleanSrc = src.split('?')[0].split('#')[0].replace(/^\/+/, '');
      const jsPath = path.resolve(browserDir, cleanSrc);
      if (!fs.existsSync(jsPath)) {
        throw new Error(`Script file not found: ${jsPath}`);
      }
      const rawJs = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
      const attrs = `${beforeSrc} ${afterSrc}`.replace(/\s+/g, ' ').trim();
      return `<script${attrs ? ` ${attrs}` : ''}>${rawJs}</script>`;
    },
  );

  // Verify zero external HTTP/HTTPS asset dependencies remain
  const externalMatches = html.match(/(?:src|href|url)\s*(?:=|\()\s*['"]?https?:\/\//gi);
  if (externalMatches && externalMatches.length > 0) {
    throw new Error(
      `Standalone HTML still contains external URLs: ${externalMatches.join(', ')}`,
    );
  }

  fs.mkdirSync(outDir, { recursive: true });
  const primaryOut = path.join(outDir, outFileName);
  const electronIndexOut = path.join(outDir, 'index.html');
  fs.writeFileSync(primaryOut, html, 'utf8');
  fs.writeFileSync(electronIndexOut, html, 'utf8');

  return {
    primaryOut,
    electronIndexOut,
    bytes: Buffer.byteLength(html, 'utf8'),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = buildSingleHtml();
  const kb = (result.bytes / 1024).toFixed(1);
  console.log(
    `[single-html] Built self-contained file (${kb} kB): ${path.relative(ROOT_DIR, result.primaryOut)}`,
  );
}
