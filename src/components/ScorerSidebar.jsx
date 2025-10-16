import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function ScorerSidebar() {
  const { pathname } = useLocation();

  const linkStyle = (path) => ({
    display: "block",
    padding: "10px 15px",
    borderRadius: "8px",
    color: pathname === path ? "#512DA8" : "#333",
    background: pathname === path ? "#ede7f6" : "transparent",
    textDecoration: "none",
    marginBottom: "6px",
    fontWeight: "500",
    transition: "0.3s",
  });

  return (
    <div>
      <h2 style={{ color: "#512DA8", marginBottom: "15px" }}>🏏 Scorer Panel</h2>
      <Link to="/cricket" style={linkStyle("/cricket")}>
        🏠 Dashboard
      </Link>
      <Link to="/cricket/matches" style={linkStyle("/cricket/matches")}>
        📅 My Matches
      </Link>
      <Link to="/cricket/live" style={linkStyle("/cricket/live")}>
        🔴 Live Score
      </Link>
      <Link to="/cricket/teams" style={linkStyle("/cricket/teams")}>
        👥 Playing 11
      </Link>
      <Link to="/cricket/points" style={linkStyle("/cricket/points")}>
        📊 Points Table
      </Link>
    </div>
  );
}