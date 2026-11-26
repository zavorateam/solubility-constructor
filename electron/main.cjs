const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;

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

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl && /^http:\/\/(127\.0\.0\.1|localhost):\d+/i.test(devUrl)) {
    void mainWindow.loadURL(devUrl);
  } else {
    const standaloneHtml = path.resolve(__dirname, '..', 'dist', 'standalone', 'index.html');
    void mainWindow.loadFile(standaloneHtml);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('print-sheet', async (event, options = {}) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) {
    return false;
  }
  const landscape = typeof options.landscape === 'boolean' ? options.landscape : true;
  const pageSize = typeof options.pageSize === 'string' ? options.pageSize : 'A4';
  const dataUrls = Array.isArray(options.dataUrls)
    ? options.dataUrls.filter((u) => typeof u === 'string' && u.startsWith('data:image/'))
    : [];

  if (dataUrls.length === 0) {
    return new Promise((resolve) => {
      win.webContents.print(
        {
          silent: false,
          printBackground: true,
          landscape,
          pageSize,
        },
        (success) => resolve(Boolean(success)),
      );
    });
  }

  const orientCss = landscape ? 'landscape' : 'portrait';
  const safeSize = /^(A3|A4|A5|B4|B5)$/.test(pageSize) ? pageSize : 'A4';
  const imagesHtml = dataUrls
    .map(
      (src) =>
        `<div class="p"><img src="${src.replace(/"/g, '')}" alt="page"></div>`,
    )
    .join('');

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${safeSize} ${orientCss};margin:0}html,body{margin:0;padding:0;background:#fff}.p{page-break-after:always;break-after:page}.p:last-child{page-break-after:auto;break-after:auto}img{width:100%;height:auto;display:block}</style></head><body>${imagesHtml}</body></html>`;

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
    return await new Promise((resolve) => {
      printWin.webContents.print(
        {
          silent: false,
          printBackground: true,
          landscape,
          pageSize: safeSize,
        },
        (success) => resolve(Boolean(success)),
      );
    });
  } finally {
    if (!printWin.isDestroyed()) {
      printWin.destroy();
    }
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
