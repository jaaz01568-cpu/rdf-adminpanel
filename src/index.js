import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

// ✅ Create root
const rootElement = document.getElementById("root");
const root = ReactDOM.createRoot(rootElement);

try {
  console.group("🟢 RDF Admin Panel Startup");
  console.log("🚀 Initializing React DOM...");
  console.log("📦 Environment:", process.env.NODE_ENV);
  console.log("📂 Mounting App component...");

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

  console.log("✅ RDF Admin Panel Rendered Successfully!");
  console.groupEnd();
} catch (error) {
  console.error("❌ Fatal render error:", error);
}

// 🔍 Optional: Performance metrics (disable in production if not needed)
reportWebVitals();