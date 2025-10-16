import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";

// 🧩 Pages
import Dashboard from "./pages/Dashboard";
import ManageScorers from "./pages/ManageScorers";
import Tournaments from "./pages/Tournaments";
import Leaderboards from "./pages/Leaderboards";
import Settings from "./pages/Settings";
import ScorerHistory from "./pages/ScorerHistory";
import MatchDashboard from "./pages/MatchDashboard";
import CrashDashboard from "./pages/CrashDashboard"; // ✅ Added
import FirebaseStatusBar from "./components/FirebaseStatusBar";

export default function AdminApp() {
  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh" }}>
      {/* ✅ Firebase Status Bar */}
      <FirebaseStatusBar />

      {/* 🟪 Main Layout */}
      <div
        style={{
          display: "flex",
          minHeight: "calc(100vh - 30px)", // adjust for status bar height
        }}
      >
        {/* 🧭 Sidebar */}
        <div
          style={{
            width: "250px",
            background: "linear-gradient(180deg, #512DA8, #673AB7)",
            color: "#fff",
            flexShrink: 0,
          }}
        >
          <Sidebar />
        </div>

        {/* 🧩 Page content */}
        <div style={{ flexGrow: 1, padding: "30px" }}>
          <Routes>
            {/* Default redirect */}
            <Route index element={<Navigate to="/admin/dashboard" replace />} />

            {/* 🌐 Admin pages */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="scorers" element={<ManageScorers />} />
            <Route path="tournaments" element={<Tournaments />} />
            <Route path="leaderboards" element={<Leaderboards />} />
            <Route path="settings" element={<Settings />} />
            <Route path="history" element={<ScorerHistory />} />
            <Route path="matchdashboard" element={<MatchDashboard />} />

            {/* 🚨 Crash Logs */}
            <Route path="crashdashboard" element={<CrashDashboard />} />

            {/* 🧠 Future Ready: Analytics Route */}
            {/* <Route path="analytics" element={<CrashAnalytics />} /> */}

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}