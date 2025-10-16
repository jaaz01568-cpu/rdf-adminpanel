import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function ScorerLayout({ children, sport, uid }) {
  const { pathname } = useLocation();

  const makeLink = (subPath = "") =>
    `/${sport}${subPath}?uid=${uid || sessionStorage.getItem("scorerUID")}`;

  const linkStyle = (path) => ({
    display: "block",
    padding: "10px 15px",
    borderRadius: "8px",
    color: pathname.includes(path) ? "#1976d2" : "#fff",
    background: pathname.includes(path) ? "#e3f2fd" : "transparent",
    textDecoration: "none",
    marginBottom: "6px",
    fontWeight: "500",
    transition: "0.3s",
  });

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#ffffff",
        color: "#000",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <div
        style={{
          width: "220px",
          background: "#1976d2",
          color: "white",
          padding: "25px 15px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h2 style={{ marginBottom: "25px", fontSize: "20px" }}>
          ⚡ {sport?.toUpperCase()} PANEL
        </h2>

        <Link to={makeLink("/dashboard")} style={linkStyle("dashboard")}>
  🏠 Dashboard
      </Link>  
       <Link to={makeLink("/matches")} style={linkStyle("matches")}>
          📅 My Matches
        </Link>
        <Link to={makeLink("/live")} style={linkStyle("live")}>
          🔴 Live Score
        </Link>
        <Link to={makeLink("/teams")} style={linkStyle("teams")}>
          👥 Playing 11
        </Link>
        <Link to={makeLink("/points")} style={linkStyle("points")}>
          📊 Points Table
        </Link>
      </div>

      <div
        style={{
          flexGrow: 1,
          padding: "30px",
          background: "#f5f7fa",
        }}
      >
        {children}
      </div>
    </div>
  );
}