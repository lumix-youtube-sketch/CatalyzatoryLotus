import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

const prevError = console.error;
console.error = (...args: any[]) => {
  if (typeof args[0] === "string" && (args[0].includes("Error:") || args[0].includes("chunk") || args[0].includes("hydrat"))) {
    console.log("[ERROR]", ...args);
  }
  prevError.apply(console, args);
};

try {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (e) {
  console.error("FATAL:", e);
  document.getElementById("root")!.innerHTML = `<div style="padding:32px;font-family:monospace;color:#e55;font-size:14px;background:#fff5f5;min-height:100vh">FATAL: ${String(e)}</div>`;
}
