const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    fullscreenable: true,
    backgroundColor: '#0f0f0f',
    autoHideMenuBar: true,
    title: 'Warriors of Multiverse',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      webSecurity: false,
      devTools: process.env.NODE_ENV === 'development',
    },
  });

  Menu.setApplicationMenu(null);

  const entryFile = path.join(__dirname, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  mainWindow.loadFile(entryFile);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
