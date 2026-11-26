import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSingleHtml } from './build-single-html.mjs';
import {
  buildElectronBuilderArgs,
  COMPILE_TARGET_SPECS,
  detectPackageManager,
  resolveCompileTargets,
} from './electron-cli.mjs';

test('detectPackageManager supports both npm and pnpm flags and lockfiles', () => {
  assert.equal(detectPackageManager(['--pm=pnpm'], {}), 'pnpm');
  assert.equal(detectPackageManager(['--pm=npm'], {}), 'npm');
  assert.equal(
    detectPackageManager([], { npm_config_user_agent: 'pnpm/9.0.0 npm/? node/v22' }),
    'pnpm',
  );
  assert.equal(
    detectPackageManager([], { npm_execpath: '/usr/local/bin/npm-cli.js' }),
    'npm',
  );
});

test('electron-cli resolves all five required compile architectures', () => {
  const all = resolveCompileTargets([]);
  assert.deepEqual(all, ['win_32', 'win_64', 'arm_64', 'linux_multilib', 'linux_64']);
  assert.deepEqual(resolveCompileTargets(['win_32', 'linux_64']), ['win_32', 'linux_64']);
  assert.throws(() => resolveCompileTargets(['unknown_os']), /Unknown target/);

  assert.equal(COMPILE_TARGET_SPECS.win_32.archFlags.includes('--ia32'), true);
  assert.equal(COMPILE_TARGET_SPECS.win_64.archFlags.includes('--x64'), true);
  assert.equal(COMPILE_TARGET_SPECS.arm_64.archFlags.includes('--arm64'), true);
  assert.equal(COMPILE_TARGET_SPECS.linux_multilib.platformFlag, '--linux');
  assert.equal(COMPILE_TARGET_SPECS.linux_64.platformFlag, '--linux');

  const armRuns = buildElectronBuilderArgs('arm_64');
  assert.equal(armRuns.length, 2);
});

test('buildSingleHtml bundles CSS, JS, fonts, and favicon into a zero-external-dependency HTML file', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sol-single-html-'));
  try {
    const browserDir = path.join(tmpRoot, 'browser');
    const mediaDir = path.join(browserDir, 'media');
    const outDir = path.join(tmpRoot, 'standalone');
    fs.mkdirSync(mediaDir, { recursive: true });

    fs.writeFileSync(path.join(mediaDir, 'icon.woff2'), Buffer.from('woff2-mock-bytes'));
    fs.writeFileSync(path.join(browserDir, 'favicon.ico'), Buffer.from('ico-mock'));
    fs.writeFileSync(
      path.join(browserDir, 'styles.css'),
      '@font-face{src:url("./media/icon.woff2") format("woff2")}body{color:#111}',
      'utf8',
    );
    fs.writeFileSync(
      path.join(browserDir, 'main.js'),
      'console.log("</script>safe-inline");',
      'utf8',
    );
    fs.writeFileSync(
      path.join(browserDir, 'index.csr.html'),
      '<!doctype html><html><head><base href="/"><link rel="icon" type="image/x-icon" href="favicon.ico"><link rel="stylesheet" href="styles.css"><noscript><link rel="stylesheet" href="styles.css"></noscript></head><body><app-root></app-root><script src="main.js" type="module"></script></body></html>',
      'utf8',
    );

    const res = buildSingleHtml({ browserDir, outDir });
    const html = fs.readFileSync(res.primaryOut, 'utf8');

    assert.equal(fs.existsSync(res.electronIndexOut), true);
    assert.equal(html.includes('<base href="./">'), true);
    assert.equal(html.includes('data:font/woff2;base64,'), true);
    assert.equal(html.includes('data:image/x-icon;base64,'), true);
    assert.equal(html.includes('<\\/script>safe-inline'), true);
    assert.equal(html.includes('href="styles.css"'), false);
    assert.equal(html.includes('src="main.js"'), false);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
