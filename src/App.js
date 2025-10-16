import "./index.css";
import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// 🧩 Core Imports
import AdminApp from "./AdminApps";
import ScorerApp from "./ScorerApp";
import LivePublic from "./sports/LivePublic";
import { ScorerProvider } from "./context/ScorerContext";

// 🧩 Error Handling Layers
import ErrorBoundary from "./components/ErrorBoundary"; // Manual crash catch
import AutoRestartBoundary from "./components/AutoRestartBoundary"; // Auto recovery

export default function App() {
  useEffect(() => {
    console.log("🚀 RDF Admin Panel Started Successfully");
    console.log("🟣 Firebase Connection Active...");
    console.log("🟢 Routes Loaded: Admin, Scorer, LivePublic");
  }, []);

  return (
    // 🧱 Top-level protection layer (Auto Restart)
    <AutoRestartBoundary>
      {/* 🧩 Inner protection layer (Error Display + Firebase crash log) */}
      <ErrorBoundary>
        <BrowserRouter>
          <ScorerProvider>
            <Routes>
              {/* 🏠 Default redirect */}
              <Route path="/" element={<Navigate to="/admin" replace />} />

              {/* 🏢 Admin Panel */}
              <Route path="/admin/*" element={<AdminApp />} />

              {/* 🏏 Scorer Panels */}
              <Route path="/cricket/*" element={<ScorerApp sport="cricket" />} />
              <Route path="/boxcricket/*" element={<ScorerApp sport="boxcricket" />} />
              <Route path="/football/*" element={<ScorerApp sport="football" />} />
              <Route path="/volleyball/*" element={<ScorerApp sport="volleyball" />} />

              {/* 📺 Public Live Scoreboard */}
              <Route path="/cricket/livepublic" element={<LivePublic />} />

              {/* ⚠️ 404 Fallback */}
              <Route
                path="*"
                element={
                  <div
                    style={{
                      textAlign: "center",
                      padding: 50,
                      fontSize: 20,
                      fontWeight: 600,
                      color: "red",
                      fontFamily: "sans-serif",
                    }}
                  >
                    ⚠️ Page Not Found <br />
                    Please check your URL or go to{" "}
                    <a href="/admin" style={{ color: "#1976d2" }}>
                      Admin Panel
                    </a>
                  </div>
                }
              />
            </Routes>
          </ScorerProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </AutoRestartBoundary>
  );
}