const {app, BrowserWindow, Menu, shell} = require('electron');
const path = require('path');
let janela;
function criarJanela() {
  janela = new BrowserWindow({
    width: 1180, height: 760, minWidth: 760, minHeight: 520,
    title: 'Orion Music',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: '#120a26',
    webPreferences: {contextIsolation: true, nodeIntegration: false}
  });
  Menu.setApplicationMenu(null);
  janela.loadFile(path.join(__dirname, '..', 'app', 'index.html'));
  janela.webContents.setWindowOpenHandler(({url}) => { shell.openExternal(url); return {action: 'deny'}; });
}
app.whenReady().then(criarJanela);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
