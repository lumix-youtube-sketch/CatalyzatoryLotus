const { app, BrowserWindow, Menu } = require("electron");
const pathModule = require("path");
const fs = require("fs");
const http = require("http");
const https = require("https");

Menu.setApplicationMenu(null);

const API_BASE_URL = "https://api.gngn.my";

function start() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    title: "Lotus",
    backgroundColor: "#FAF9F7",
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const distPath = pathModule.join(__dirname, "..", "dist");
  const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webm": "audio/webm",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
  };

  const server = http.createServer((req, res) => {
    if (req.url === "/api/anthropic") {
      const chunks = [];
      req.on("data", (chunk) => { chunks.push(chunk); });
      req.on("end", () => {
        const bodyBuf = Buffer.concat(chunks);
        const urlObj = new URL(API_BASE_URL + "/v1/messages");

        // Proxy the request directly to Anthropic
        const options = {
          hostname: urlObj.hostname,
          port: urlObj.port || 443,
          path: urlObj.pathname,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer sk_live_qRhbskVhAyt07q45rN7fLZu7xKGG9X2cjY_kaepM3_8",
            "anthropic-version": "2023-06-01",
            "Content-Length": bodyBuf.length,
          },
        };

        const proxyReq = https.request(options, (proxyRes) => {
          let data = "";
          proxyRes.on("data", (chunk) => { data += chunk; });
          proxyRes.on("end", () => {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(data);
          });
        });

        proxyReq.on("error", (e) => {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: e.message }));
        });

        proxyReq.write(bodyBuf);
        proxyReq.end();
      });
      return;
    }

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, anthropic-version");
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

    let urlPath = req.url.split("?")[0];
    if (urlPath === "/") urlPath = "/index.html";
    const filePath = pathModule.join(distPath, urlPath);
    const ext = pathModule.extname(filePath);
    const mime = MIME[ext] || "application/octet-stream";

    fs.readFile(filePath, (err, data) => {
      if (err) {
        fs.readFile(pathModule.join(distPath, "index.html"), (err2, html) => {
          if (err2) { res.writeHead(500); res.end("Error"); return; }
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end(html);
        });
        return;
      }
      res.writeHead(200, { "Content-Type": mime });
      res.end(data);
    });
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      server.listen(0, "127.0.0.1");
    }
  });

  server.listen(3847, "127.0.0.1", () => {
    const port = server.address().port;
    win.loadURL("http://127.0.0.1:" + port).catch((e) => {
      console.error("Load error:", e.message);
    });
  });

  win.webContents.on("console-message", (_ev, level, msg) => {
    if (level >= 2) console.error("[Renderer]", msg);
  });

  win.once("ready-to-show", () => win.show());
}

app.whenReady().then(start);
app.on("window-all-closed", () => app.quit());
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) start(); });
