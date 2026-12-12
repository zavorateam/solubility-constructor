const { app, BrowserWindow, ipcMain, nativeImage, shell } = require('electron');
const path = require('path');
const { fileURLToPath } = require('url');

const PAGE_SIZES = new Set(['A3', 'A4', 'A5', 'B4', 'B5']);
const MAX_PRINT_PAGES = 16;
const MAX_PAGE_BYTES = 12 * 1024 * 1024;
const MAX_TOTAL_PRINT_BYTES = 32 * 1024 * 1024;
const MAX_JPEG_DIMENSION = 8000;
const MAX_JPEG_PIXELS = 20 * 1000 * 1000;
const MAX_TOTAL_JPEG_PIXELS = 40 * 1000 * 1000;
const PRINT_CALLBACK_TIMEOUT_MS = 5 * 60 * 1000;
const JPEG_DATA_URL = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/;

let mainWindow = null;
let trustedDevOrigin = null;
let printJobActive = false;

function parseTrustedDevUrl(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  try {
    const url = new URL(value);
    if (
      url.protocol !== 'http:' ||
      !['localhost', '127.0.0.1'].includes(url.hostname) ||
      !url.port ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    const port = Number(url.port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

const standaloneHtml = path.resolve(__dirname, '..', 'dist', 'standalone', 'index.html');
trustedDevOrigin = parseTrustedDevUrl(process.env.ELECTRON_DEV_URL)?.origin ?? null;

function isTrustedRendererUrl(value) {
  if (typeof value !== 'string') {
    return false;
  }
  const fragmentIndex = value.indexOf('#');
  const queryIndex = value.indexOf('?');
  if (queryIndex !== -1 && (fragmentIndex === -1 || queryIndex < fragmentIndex)) {
    return false;
  }
  try {
    const url = new URL(value);
    if (
      url.protocol === 'file:' &&
      url.hostname === '' &&
      !url.search &&
      !url.username &&
      !url.password
    ) {
      return fileURLToPath(url) === standaloneHtml;
    }
    return Boolean(
      trustedDevOrigin &&
      url.protocol === 'http:' &&
      url.origin === trustedDevOrigin &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function handleRendererNavigation(event, navigationUrl, isMainFrame) {
  if (isTrustedRendererUrl(navigationUrl)) {
    return;
  }
  event.preventDefault();
  if (isMainFrame) {
    delegateExternalUrl(navigationUrl);
  }
}

function safeExternalUrl(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function delegateExternalUrl(value) {
  const safeUrl = safeExternalUrl(value);
  if (!safeUrl) {
    return;
  }
  try {
    void Promise.resolve(shell.openExternal(safeUrl)).catch(() => {});
  } catch {
    // External URL delegation must never interrupt renderer navigation handling.
  }
}

function validateJpegDataUrls(dataUrls) {
  if (!Array.isArray(dataUrls) || dataUrls.length === 0 || dataUrls.length > MAX_PRINT_PAGES) {
    return null;
  }

  const validated = [];
  let totalBytes = 0;
  let totalPixels = 0;
  for (const dataUrl of dataUrls) {
    if (typeof dataUrl !== 'string') {
      return null;
    }
    const match = JPEG_DATA_URL.exec(dataUrl);
    if (!match) {
      return null;
    }
    const base64 = match[1];
    if (base64.length % 4 !== 0) {
      return null;
    }
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    const byteLength = (base64.length / 4) * 3 - padding;
    if (byteLength <= 0 || byteLength > MAX_PAGE_BYTES || totalBytes + byteLength > MAX_TOTAL_PRINT_BYTES) {
      return null;
    }
    const decoded = Buffer.from(base64, 'base64');
    if (
      decoded.length !== byteLength ||
      decoded.toString('base64') !== base64 ||
      decoded[0] !== 0xff ||
      decoded[1] !== 0xd8 ||
      decoded[2] !== 0xff
    ) {
      return null;
    }
    const dimensions = readBoundedJpegDimensions(decoded);
    if (!dimensions || totalPixels + dimensions.width * dimensions.height > MAX_TOTAL_JPEG_PIXELS) {
      return null;
    }
    let decodedImage;
    let decodedSize;
    try {
      decodedImage = nativeImage.createFromDataURL(dataUrl);
      if (!decodedImage || decodedImage.isEmpty()) return null;
      decodedSize = decodedImage.getSize();
    } catch {
      return null;
    }
    if (
      decodedSize.width !== dimensions.width ||
      decodedSize.height !== dimensions.height
    ) {
      return null;
    }
    totalPixels += dimensions.width * dimensions.height;
    totalBytes += byteLength;
    validated.push(dataUrl);
  }
  return validated;
}

function readBoundedJpegDimensions(bytes) {
  if (bytes.length < 16 || bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
    return null;
  }

  // Canvas.toDataURL('image/jpeg') emits baseline DCT JPEGs. Reject other
  // processes/scan modes rather than attempting a partial general JPEG parse.
  const supportedSofMarkers = new Set([0xc0]);
  let offset = 2;
  let dimensionsSeen = false;
  let scanSeen = false;
  let frameComponents = 0;
  let dimensions = null;

  while (offset < bytes.length - 2) {
    if (bytes[offset] !== 0xff) {
      return null;
    }
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    if (offset >= bytes.length) return null;
    const marker = bytes[offset++];
    if (marker === 0x00 || marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      return null;
    }
    if (offset + 2 > bytes.length - 2) return null;
    const segmentLength = (bytes[offset] << 8) | bytes[offset + 1];
    if (segmentLength < 2 || offset + segmentLength > bytes.length - 2) return null;

    if (supportedSofMarkers.has(marker)) {
      if (dimensionsSeen || segmentLength < 11) return null;
      const precision = bytes[offset + 2];
      const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
      const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const components = bytes[offset + 7];
      if (
        precision !== 8 ||
        width < 1 || height < 1 ||
        width > MAX_JPEG_DIMENSION || height > MAX_JPEG_DIMENSION ||
        width * height > MAX_JPEG_PIXELS ||
        components < 1 || components > 4 ||
        segmentLength !== 8 + components * 3
      ) {
        return null;
      }
      dimensionsSeen = true;
      frameComponents = components;
      dimensions = { width, height };
    }

    offset += segmentLength;
    if (marker === 0xda) {
      const scanComponentCount = bytes[offset - segmentLength + 2];
      if (
        !dimensionsSeen ||
        segmentLength < 8 ||
        segmentLength !== 6 + scanComponentCount * 2 ||
        scanComponentCount !== frameComponents
      ) {
        return null;
      }
      scanSeen = true;
      let entropyBytes = 0;
      while (offset < bytes.length) {
        if (bytes[offset] !== 0xff) {
          entropyBytes += 1;
          offset += 1;
          continue;
        }
        const next = bytes[offset + 1];
        if (next === 0x00 || (next >= 0xd0 && next <= 0xd7)) {
          entropyBytes += 1;
          offset += 2;
          continue;
        }
        return next === 0xd9 && offset === bytes.length - 2 && entropyBytes > 0 ? dimensions : null;
      }
      return null;
    }
  }

  return dimensionsSeen && scanSeen ? dimensions : null;
}

function printWithTimeout(webContents, options) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => resolve(false), PRINT_CALLBACK_TIMEOUT_MS);
    try {
      webContents.print(options, (success) => {
        clearTimeout(timeout);
        resolve(Boolean(success));
      });
    } catch (error) {
      clearTimeout(timeout);
      reject(error);
    }
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 390,
    minHeight: 560,
    autoHideMenuBar: true,
    title: 'Растворимость-конструктор',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.on('will-frame-navigate', (event) => {
    handleRendererNavigation(event, event.url, event.isMainFrame);
  });
  mainWindow.webContents.on('will-redirect', (event, navigationUrl, _isInPlace, isMainFrame) => {
    handleRendererNavigation(event, navigationUrl, isMainFrame === true);
  });
  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });

  const devUrl = parseTrustedDevUrl(process.env.ELECTRON_DEV_URL);
  if (devUrl && trustedDevOrigin === devUrl.origin) {
    void mainWindow.loadURL(devUrl.href);
  } else {
    void mainWindow.loadFile(standaloneHtml);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('print-sheet', async (event, options = {}) => {
  if (
    !mainWindow ||
    mainWindow.isDestroyed() ||
    event.sender !== mainWindow.webContents ||
    event.senderFrame !== mainWindow.webContents.mainFrame ||
    !isTrustedRendererUrl(event.senderFrame.url)
  ) {
    return false;
  }
  if (printJobActive) return false;
  printJobActive = true;

  try {
    if (!options || typeof options !== 'object' || Array.isArray(options)) {
      return false;
    }

    const landscape = typeof options.landscape === 'boolean' ? options.landscape : true;
    const pageSize = typeof options.pageSize === 'string' ? options.pageSize : 'A4';
    if (!PAGE_SIZES.has(pageSize)) {
      return false;
    }

    const hasDataUrls = Object.prototype.hasOwnProperty.call(options, 'dataUrls');
    if (!hasDataUrls) {
      return await printWithTimeout(
        mainWindow.webContents,
        { silent: false, printBackground: true, landscape, pageSize },
      );
    }

    const dataUrls = validateJpegDataUrls(options.dataUrls);
    if (!dataUrls) {
      return false;
    }

    const orientCss = landscape ? 'landscape' : 'portrait';
    const imagesHtml = dataUrls
      .map((src) => `<div class="p"><img src="${src}" alt="page"></div>`)
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${pageSize} ${orientCss};margin:0}html,body{margin:0;padding:0;background:#fff}.p{page-break-after:always;break-after:page}.p:last-child{page-break-after:auto;break-after:auto}img{width:100%;height:auto;display:block}</style></head><body>${imagesHtml}</body></html>`;

    const printWin = new BrowserWindow({
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    try {
      await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
      return await printWithTimeout(
        printWin.webContents,
        { silent: false, printBackground: true, landscape, pageSize },
      );
    } finally {
      if (!printWin.isDestroyed()) {
        printWin.destroy();
      }
    }
  } finally {
    printJobActive = false;
  }
});

app.whenReady().then(() => {
  createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('open-external', async (event, value) => {
  if (
    !mainWindow ||
    mainWindow.isDestroyed() ||
    event.sender !== mainWindow.webContents ||
    event.senderFrame !== mainWindow.webContents.mainFrame ||
    !isTrustedRendererUrl(event.senderFrame.url)
  ) {
    return false;
  }

  const safeUrl = safeExternalUrl(value);
  if (!safeUrl) {
    return false;
  }
  try {
    await shell.openExternal(safeUrl);
    return true;
  } catch {
    return false;
  }
});
