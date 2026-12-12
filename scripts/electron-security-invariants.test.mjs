import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function readProjectFile(relativePath) {
  return fs.readFileSync(path.join(ROOT_DIR, relativePath), 'utf8');
}

function makeBaselineJpeg({ width = 3, height = 2 } = {}) {
  return Buffer.from([
    0xff, 0xd8,
    0xff, 0xc0, 0x00, 0x11, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03,
    0x01, 0x11, 0x00,
    0x02, 0x11, 0x00,
    0x03, 0x11, 0x00,
    0xff, 0xda, 0x00, 0x0c, 0x03,
    0x01, 0x00, 0x02, 0x11, 0x03, 0x11,
    0x00, 0x3f, 0x00,
    0x2a, 0xff, 0xd9,
  ]);
}

function createElectronHarness({ failNextPrintLoad = false, failNativeDecode = false, neverPrintCount = 0, printTimeoutMs = 10 } = {}) {
  const mainFileUrl = pathToFileURL(path.resolve(ROOT_DIR, 'dist/standalone/index.html')).href;
  const listeners = new Map();
  const externalUrls = [];
  const printCallbacks = [];
  const ipcHandlers = new Map();
  let readyCallback;
  let failLoad = failNextPrintLoad;
  let rejectNativeDecode = failNativeDecode;
  let neverPrints = neverPrintCount;
  const windows = [];

  class MockBrowserWindow {
    constructor(options) {
      this.options = options;
      this.destroyed = false;
      this.webContents = {
        mainFrame: { url: mainFileUrl },
        on: (name, callback) => listeners.set(name, callback),
        setWindowOpenHandler: (callback) => { this.windowOpenHandler = callback; },
        print: (_options, callback) => {
          if (neverPrints > 0) {
            neverPrints -= 1;
            return;
          }
          printCallbacks.push(callback);
        },
      };
      windows.push(this);
    }
    loadFile() { return Promise.resolve(); }
    loadURL() {
      if (this.options.show === false && failLoad) {
        failLoad = false;
        return Promise.reject(new Error('mock load failure'));
      }
      return Promise.resolve();
    }
    isDestroyed() { return this.destroyed; }
    destroy() { this.destroyed = true; }
    on() {}
    static getAllWindows() { return windows.filter((window) => !window.destroyed); }
  }

  const electron = {
    app: {
      whenReady: () => ({ then: (callback) => { readyCallback = callback; } }),
      on() {},
      quit() {},
    },
    BrowserWindow: MockBrowserWindow,
    ipcMain: { handle: (channel, callback) => { ipcHandlers.set(channel, callback); } },
    nativeImage: {
      createFromDataURL: (dataUrl) => {
        const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
        return {
          isEmpty: () => rejectNativeDecode,
          getSize: () => ({ width: (bytes[9] << 8) | bytes[10], height: (bytes[7] << 8) | bytes[8] }),
        };
      },
    },
    shell: { openExternal: (url) => { externalUrls.push(url); return Promise.resolve(); } },
  };
  const source = readProjectFile('electron/main.cjs').replace(
    'const PRINT_CALLBACK_TIMEOUT_MS = 5 * 60 * 1000;',
    `const PRINT_CALLBACK_TIMEOUT_MS = ${printTimeoutMs};`,
  );
  vm.runInNewContext(source, {
    require: (name) => name === 'electron' ? electron : require(name),
    __dirname: path.join(ROOT_DIR, 'electron'),
    process: { env: {}, platform: 'linux' },
    Buffer,
    URL,
    setTimeout,
    clearTimeout,
    console,
  }, { filename: 'electron/main.cjs' });
  readyCallback();

  return {
    externalUrls,
    listeners,
    printCallbacks,
    windows,
    invoke: (options, senderFrame = windows[0].webContents.mainFrame, sender = windows[0].webContents) => ipcHandlers.get('print-sheet')({
      sender,
      senderFrame,
    }, options),
    invokeChannel: (channel, value, senderFrame = windows[0].webContents.mainFrame, sender = windows[0].webContents) => ipcHandlers.get(channel)(
      { sender, senderFrame },
      value,
    ),
    failLoad: () => { failLoad = true; },
    failNativeDecode: () => { rejectNativeDecode = true; },
  };
}

test('every BrowserWindow uses the isolated, sandboxed renderer boundary', () => {
  const main = readProjectFile('electron/main.cjs');
  const preferenceBlocks = [...main.matchAll(/webPreferences\s*:\s*\{([^}]*)\}/gs)];

  assert.equal(preferenceBlocks.length, 2, 'expected the app and print BrowserWindows to declare webPreferences');
  for (const [, preferences] of preferenceBlocks) {
    assert.match(preferences, /\bsandbox\s*:\s*true\b/);
    assert.match(preferences, /\bcontextIsolation\s*:\s*true\b/);
    assert.match(preferences, /\bnodeIntegration\s*:\s*false\b/);
  }
});

test('renderer navigation and newly opened windows cannot escape the local app', () => {
  const main = readProjectFile('electron/main.cjs');

  assert.match(main, /url\.protocol\s*===\s*['"]file:['"]/);
  assert.match(main, /url\.hostname\s*===\s*['"]['"]/);
  assert.match(main, /queryIndex\s*!==\s*-1/);
  assert.match(main, /fileURLToPath\(url\)\s*===\s*standaloneHtml/);
  assert.match(main, /function\s+parseTrustedDevUrl\s*\(/);
  assert.match(main, /url\.protocol\s*!==\s*['"]http:['"]/);
  assert.match(main, /\['localhost',\s*'127\.0\.0\.1'\]\.includes\(url\.hostname\)/);
  assert.match(main, /url\.username\s*\|\|\s*url\.password/);
  assert.match(main, /url\.pathname\s*!==\s*['"]\/['"]/);
  assert.match(main, /Number\.isInteger\(port\)\s*\|\|\s*port\s*<\s*1\s*\|\|\s*port\s*>\s*65535/);
  assert.match(main, /url\.origin\s*===\s*trustedDevOrigin/);

  assert.match(main, /function\s+handleRendererNavigation\(event,\s*navigationUrl,\s*isMainFrame\)/);
  assert.match(main, /if\s*\(isMainFrame\)\s*\{\s*delegateExternalUrl\(navigationUrl\)/);
  assert.match(main, /will-frame-navigate['"]\s*,\s*\(event\)\s*=>\s*\{\s*handleRendererNavigation\(event, event\.url, event\.isMainFrame\)/);
  assert.match(main, /will-redirect['"]\s*,\s*\(event, navigationUrl, _isInPlace, isMainFrame\)\s*=>\s*\{\s*handleRendererNavigation\(event, navigationUrl, isMainFrame === true\)/);
  assert.match(main, /setWindowOpenHandler\(\(\)\s*=>\s*\{\s*return\s*\{\s*action:\s*['"]deny['"]\s*\}/);
  assert.match(main, /ipcMain\.handle\(['"]open-external['"],\s*async\s*\(event,\s*value\)\s*=>\s*\{/);
  assert.match(main, /event\.sender\s*!==\s*mainWindow\.webContents/);
  assert.match(main, /event\.senderFrame\s*!==\s*mainWindow\.webContents\.mainFrame/);
  assert.match(main, /isTrustedRendererUrl\(event\.senderFrame\.url\)/);
  assert.match(main, /const safeUrl = safeExternalUrl\(value\)/);
  assert.match(main, /await shell\.openExternal\(safeUrl\)/);
  assert.match(main, /function\s+safeExternalUrl\s*\(/);
  assert.match(main, /\[['"]http:['"],\s*['"]https:['"]\]\.includes\(url\.protocol\)/);
  assert.match(main, /url\.username\s*\|\|\s*url\.password/);
  assert.match(main, /shell\.openExternal\(safeUrl\)/);
  assert.match(main, /\.catch\(\(\)\s*=>\s*\{\}\)/);
  assert.match(main, /catch\s*\{\s*\/\/ External URL delegation/);
});

test('packaged renderer URL trust permits fragments but rejects other file URLs and queries', () => {
  const main = readProjectFile('electron/main.cjs');
  const trustedFunction = main.match(/function isTrustedRendererUrl\(value\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(trustedFunction, 'expected the renderer URL trust function');

  const standaloneHtml = path.resolve(ROOT_DIR, 'dist/standalone/index.html');
  const isTrustedRendererUrl = vm.runInNewContext(`${trustedFunction}; isTrustedRendererUrl`, {
    URL,
    standaloneHtml,
    fileURLToPath,
    trustedDevOrigin: null,
  });
  const packagedUrl = pathToFileURL(standaloneHtml).href;

  assert.equal(isTrustedRendererUrl(`${packagedUrl}#s=share-token`), true);
  assert.equal(isTrustedRendererUrl(`${packagedUrl}?`), false);
  assert.equal(isTrustedRendererUrl(`${packagedUrl}?#s=share-token`), false);
  assert.equal(isTrustedRendererUrl(`${packagedUrl}#s=share?token`), true);
  assert.equal(isTrustedRendererUrl(pathToFileURL(path.join(ROOT_DIR, 'dist/standalone/other.html')).href), false);
  assert.equal(isTrustedRendererUrl(`${packagedUrl}?unexpected=1`), false);
});

test('print IPC is bound to the trusted main frame and validates its options', () => {
  const main = readProjectFile('electron/main.cjs');

  assert.match(main, /event\.sender\s*!==\s*mainWindow\.webContents/);
  assert.match(main, /event\.senderFrame\s*!==\s*mainWindow\.webContents\.mainFrame/);
  assert.match(main, /isTrustedRendererUrl\(event\.senderFrame\.url\)/);
  assert.match(main, /if\s*\(!options\s*\|\|\s*typeof options !== ['"]object['"]\s*\|\|\s*Array\.isArray\(options\)\)/);
  assert.match(main, /const PAGE_SIZES\s*=\s*new Set\(\[['"]A3['"],\s*['"]A4['"],\s*['"]A5['"],\s*['"]B4['"],\s*['"]B5['"]\]\)/);
  assert.match(main, /if\s*\(!PAGE_SIZES\.has\(pageSize\)\)\s*\{\s*return false;/);
  assert.equal((main.match(/pageSize\s*\}/g) ?? []).length >= 2, true, 'validated pageSize must reach both print paths');
});

test('print preview accepts bounded, canonical JPEG data URLs only', () => {
  const main = readProjectFile('electron/main.cjs');
  const renderer = readProjectFile('src/app/app.ts');

  assert.match(main, /MAX_PRINT_PAGES\s*=\s*16/);
  assert.match(main, /MAX_PAGE_BYTES\s*=\s*12\s*\*\s*1024\s*\*\s*1024/);
  assert.match(main, /MAX_TOTAL_PRINT_BYTES\s*=\s*32\s*\*\s*1024\s*\*\s*1024/);
  assert.match(main, /MAX_JPEG_DIMENSION\s*=\s*8000/);
  assert.match(main, /MAX_JPEG_PIXELS\s*=\s*20\s*\*\s*1000\s*\*\s*1000/);
  assert.match(main, /MAX_TOTAL_JPEG_PIXELS\s*=\s*40\s*\*\s*1000\s*\*\s*1000/);
  assert.match(main, /PRINT_CALLBACK_TIMEOUT_MS\s*=\s*5\s*\*\s*60\s*\*\s*1000/);
  assert.match(main, /data:image\\\/jpeg;base64,/);
  assert.match(main, /dataUrls\.length\s*>\s*MAX_PRINT_PAGES/);
  assert.match(main, /byteLength\s*>\s*MAX_PAGE_BYTES/);
  assert.match(main, /totalBytes\s*\+\s*byteLength\s*>\s*MAX_TOTAL_PRINT_BYTES/);
  assert.match(main, /decoded\.toString\(['"]base64['"]\)\s*!==\s*base64/);
  assert.match(main, /readBoundedJpegDimensions\(decoded\)/);
  assert.match(main, /nativeImage\.createFromDataURL\(dataUrl\)/);
  assert.match(main, /function\s+printWithTimeout\(/);
  assert.match(main, /const supportedSofMarkers = new Set\(\[0xc0\]\)/);
  assert.match(main, /const dataUrls\s*=\s*validateJpegDataUrls\(options\.dataUrls\)/);
  assert.match(main, /if\s*\(!dataUrls\)\s*\{\s*return false;/);
  assert.match(main, /src="\$\{src\}"/);
  assert.match(renderer, /canvas\.toDataURL\(['"]image\/jpeg['"],\s*0\.94\)/);
  assert.doesNotMatch(main, /dataUrls[\s\S]{0,300}?filter\(\(u\)\s*=>\s*typeof u\s*===\s*['"]string['"]\s*&&\s*u\.startsWith/);
});

test('mock Electron navigation delegates only main-frame external URLs', () => {
  const harness = createElectronHarness();
  const willFrameNavigate = harness.listeners.get('will-frame-navigate');
  const willRedirect = harness.listeners.get('will-redirect');
  let prevented = 0;
  const event = { preventDefault: () => { prevented += 1; } };

  willFrameNavigate({ ...event, url: 'https://example.com/page', isMainFrame: true });
  willFrameNavigate({ ...event, url: 'https://subframe.example/page', isMainFrame: false });
  willRedirect(event, 'https://subframe.example/page', false, false);
  willRedirect(event, 'https://main.example/page', false, true);

  assert.equal(prevented, 4);
  assert.deepEqual(harness.externalUrls, ['https://example.com/page', 'https://main.example/page']);
});

test('mock Electron window.open is always denied without external delegation', () => {
  const harness = createElectronHarness();
  const result = harness.windows[0].windowOpenHandler({ url: 'https://popup.example/' });

  assert.equal(result.action, 'deny');
  assert.deepEqual(harness.externalUrls, []);
});

test('open-external IPC delegates only from the trusted main frame', async () => {
  const harness = createElectronHarness();
  const mainContents = harness.windows[0].webContents;

  assert.equal(await harness.invokeChannel('open-external', 'https://example.com/path?q=1'), true);
  assert.deepEqual(harness.externalUrls, ['https://example.com/path?q=1']);

  assert.equal(await harness.invokeChannel('open-external', 'https://subframe.example/', { url: mainContents.mainFrame.url + '#child' }), false);
  assert.equal(await harness.invokeChannel('open-external', 'https://foreign.example/', mainContents.mainFrame, {}), false);

  const trustedUrl = mainContents.mainFrame.url;
  mainContents.mainFrame.url = 'https://attacker.example/';
  assert.equal(await harness.invokeChannel('open-external', 'https://untrusted-frame.example/'), false);
  mainContents.mainFrame.url = trustedUrl;

  for (const unsafeUrl of [
    'javascript:alert(1)',
    'file:///etc/passwd',
    'data:text/html,hello',
    'https://user:pass@example.com/',
    'not a URL',
  ]) {
    assert.equal(await harness.invokeChannel('open-external', unsafeUrl), false, unsafeUrl);
  }

  harness.windows[0].destroyed = true;
  assert.equal(await harness.invokeChannel('open-external', 'https://closed-window.example/'), false);
  assert.deepEqual(harness.externalUrls, ['https://example.com/path?q=1']);
});

test('mock Electron print IPC rejects foreign senders, subframes, and untrusted frame URLs', async () => {
  const harness = createElectronHarness();
  const jpegUrl = `data:image/jpeg;base64,${makeBaselineJpeg().toString('base64')}`;
  const mainContents = harness.windows[0].webContents;

  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }, { url: mainContents.mainFrame.url }), false);
  const trustedUrl = mainContents.mainFrame.url;
  mainContents.mainFrame.url = 'https://attacker.example/';
  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }), false);
  mainContents.mainFrame.url = trustedUrl;
  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }, mainContents.mainFrame, {}), false);
  assert.equal(harness.windows.length, 1, 'rejected IPC requests must not create print windows');
});

test('mock Electron print IPC rejects malformed or oversized JPEGs and enforces single-flight', async () => {
  const harness = createElectronHarness();
  const jpegUrl = `data:image/jpeg;base64,${makeBaselineJpeg().toString('base64')}`;
  const oversized = `data:image/jpeg;base64,${makeBaselineJpeg({ width: 10000, height: 3000 }).toString('base64')}`;
  const fiveMegapixelPage = `data:image/jpeg;base64,${makeBaselineJpeg({ width: 2500, height: 2000 }).toString('base64')}`;

  assert.equal(await harness.invoke({ dataUrls: ['data:image/jpeg;base64,/9j/'] }), false);
  assert.equal(await harness.invoke({ dataUrls: [oversized] }), false);
  assert.equal(await harness.invoke({ dataUrls: Array(9).fill(fiveMegapixelPage) }), false);
  assert.equal(await harness.invoke({ dataUrls: [jpegUrl], pageSize: 'INVALID' }), false);

  const first = harness.invoke({ dataUrls: [jpegUrl] });
  await new Promise(setImmediate);
  assert.equal(harness.printCallbacks.length, 1, 'first print job should reach the print callback');
  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }), false, 'parallel print job must be rejected');
  harness.printCallbacks.shift()(true);
  assert.equal(await first, true);

  const second = harness.invoke({ dataUrls: [jpegUrl] });
  await new Promise(setImmediate);
  assert.equal(harness.printCallbacks.length, 1, 'single-flight lock must clear after completion');
  harness.printCallbacks.shift()(true);
  assert.equal(await second, true);
});

test('mock Electron rejects JPEG data that passes header checks but fails native decoding', async () => {
  const harness = createElectronHarness({ failNativeDecode: true });
  const jpegUrl = `data:image/jpeg;base64,${makeBaselineJpeg().toString('base64')}`;

  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }), false);
  assert.equal(harness.windows.length, 1, 'undecodable payloads must not create print windows');
});

test('mock Electron print IPC releases single-flight lock when print-window loading throws', async () => {
  const harness = createElectronHarness({ failNextPrintLoad: true });
  const jpegUrl = `data:image/jpeg;base64,${makeBaselineJpeg().toString('base64')}`;

  await assert.rejects(harness.invoke({ dataUrls: [jpegUrl] }), /mock load failure/);
  const next = harness.invoke({ dataUrls: [jpegUrl] });
  await new Promise(setImmediate);
  assert.equal(harness.printCallbacks.length, 1, 'lock must clear in finally after load failure');
  harness.printCallbacks.shift()(true);
  assert.equal(await next, true);
});

test('mock Electron print IPC releases single-flight lock when Electron never calls back', async () => {
  const harness = createElectronHarness({ neverPrintCount: 1, printTimeoutMs: 10 });
  const jpegUrl = `data:image/jpeg;base64,${makeBaselineJpeg().toString('base64')}`;

  assert.equal(await harness.invoke({ dataUrls: [jpegUrl] }), false);
  const next = harness.invoke({ dataUrls: [jpegUrl] });
  await new Promise(setImmediate);
  assert.equal(harness.printCallbacks.length, 1, 'timeout must release the single-flight lock');
  harness.printCallbacks.shift()(true);
  assert.equal(await next, true);
});

test('preload exposes only the narrow renderer API', () => {
  const preload = readProjectFile('electron/preload.cjs');
  let exposedName;
  let exposedApi;
  const invoked = [];
  vm.runInNewContext(preload, {
    require: () => ({
      contextBridge: { exposeInMainWorld: (name, api) => { exposedName = name; exposedApi = api; } },
      ipcRenderer: { invoke: (channel, value) => { invoked.push([channel, value]); return Promise.resolve(true); } },
    }),
  }, { filename: 'electron/preload.cjs' });

  assert.equal(exposedName, 'electronApi');
  assert.deepEqual(Object.keys(exposedApi), ['isElectron', 'printSheet', 'openExternal']);
  assert.equal(exposedApi.isElectron, true);
  exposedApi.printSheet({ pageSize: 'A4' });
  exposedApi.openExternal('https://example.com/');
  assert.deepEqual(invoked, [
    ['print-sheet', { pageSize: 'A4' }],
    ['open-external', 'https://example.com/'],
  ]);
  assert.doesNotMatch(preload, /exposeInMainWorld\s*\(\s*['"](?:require|ipcRenderer|electron)['"]|ipcRenderer\.(?:send|on|once|removeAllListeners)\s*\(/);
});

test('packaged application uses an explicit minimal file allowlist', () => {
  const builder = require(path.join(ROOT_DIR, 'electron-builder.config.cjs'));

  assert.deepEqual(builder.files, [
    'electron/**/*',
    'dist/standalone/index.html',
    'dist/standalone/solubility-table.html',
    'package.json',
    '!**/node_modules/**/*',
  ]);
  assert.ok(builder.files.some((entry) => entry.startsWith('!') && entry.includes('node_modules')));
  assert.equal(builder.files.some((entry) => entry === 'node_modules/**/*' || entry === '**/*'), false);
});

test('deployment builds the standalone app and rejects external asset URLs', () => {
  const deploy = readProjectFile('deploy.sh');
  const standaloneBuilder = readProjectFile('scripts/build-single-html.mjs');

  assert.match(deploy, /\$PM\s+run\s+build/);
  assert.match(deploy, /dist\/standalone\/index\.html/);
  assert.match(deploy, /https?:\/\//);
  assert.match(standaloneBuilder, /External CSS url\(\) is forbidden/);
  assert.match(standaloneBuilder, /External stylesheet is forbidden/);
  assert.match(standaloneBuilder, /External script is forbidden/);
  assert.match(standaloneBuilder, /Standalone HTML still contains external URLs/);
});
