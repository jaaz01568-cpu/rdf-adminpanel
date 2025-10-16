import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();

  // Active link highlight helper
  const isActive = (path) => location.pathname === path;

  return (
    <div
      style={{
        width: "230px",
        height: "100vh",
        background: "linear-gradient(180deg, #4A148C, #7B1FA2)",
        color: "white",
        padding: "25px 20px",
        position: "fixed",
        boxShadow: "2px 0 10px rgba(0,0,0,0.2)",
      }}
    >
      <h2
        style={{
          marginBottom: "30px",
          textAlign: "center",
          fontWeight: "700",
          letterSpacing: "1px",
          fontSize: "22px",
        }}
      >
        RDF Admin
      </h2>

      {/* 🔹 Main Menu Section */}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {menuItems.map((item) => (
          <li key={item.path} style={{ marginBottom: "10px" }}>
            <Link
              to={`/admin${item.path}`}
              style={{
                ...linkStyle,
                backgroundColor: isActive(`/admin${item.path}`)
                  ? "rgba(255,255,255,0.15)"
                  : "transparent",
              }}
            >
              <span style={{ marginRight: "10px" }}>{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <hr
        style={{
          borderColor: "rgba(255,255,255,0.2)",
          margin: "15px 0",
        }}
      />

      {/* 🔹 Extra Tools Section */}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        <li style={{ marginBottom: "10px" }}>
          <Link
            to="/admin/history"
            style={{
              ...linkStyle,
              backgroundColor: isActive("/admin/history")
                ? "rgba(255,255,255,0.15)"
                : "transparent",
            }}
          >
            <span style={{ marginRight: "10px" }}>🕒</span> Scorer History
          </Link>
        </li>

        <li style={{ marginBottom: "10px" }}>
          <Link
            to="/admin/matchdashboard"
            style={{
              ...linkStyle,
              backgroundColor: isActive("/admin/matchdashboard")
                ? "rgba(255,255,255,0.15)"
                : "transparent",
            }}
          >
            <span style={{ marginRight: "10px" }}>📈</span> Match Dashboard
          </Link>
        </li>

        {/* 🚨 NEW: Crash Dashboard Link */}
        <li>
          <Link
            to="/admin/crashdashboard"
            style={{
              ...linkStyle,
              backgroundColor: isActive("/admin/crashdashboard")
                ? "rgba(255,255,255,0.15)"
                : "transparent",
            }}
          >
            <span style={{ marginRight: "10px" }}>🚨</span> Crash Logs
          </Link>
        </li>
      </ul>
    </div>
  );
}

// 🔹 Link Style
const linkStyle = {
  display: "flex",
  alignItems: "center",
  color: "white",
  padding: "10px 15px",
  borderRadius: "8px",
  textDecoration: "none",
  fontWeight: "500",
  transition: "all 0.3s ease",
};

// 🔹 Menu Items
const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: "🏠" },
  { path: "/scorers", label: "Manage Scorers", icon: "🧾" },
  { path: "/tournaments", label: "Tournaments", icon: "🏆" },
  { path: "/leaderboards", label: "Leaderboards", icon: "📊" },
  { path: "/settings", label: "Settings", icon: "⚙️" },
];