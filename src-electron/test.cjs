const { app, BrowserWindow } = require("electron");
app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 800, height: 600, show: true });
  win.loadFile("dist/index.html").catch(e => console.error("ERROR:", e.message));
  win.webContents.on("console-message", (_, lvl, msg) => console.log("BROWSER:", lvl, msg));
  win.webContents.on("did-fail-load", (_, code, desc) => console.error("FAIL:", code, desc));
});
