import React from "react";

export default class AutoRestartBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, lastCrash: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, lastCrash: new Date().toLocaleTimeString() };
  }

  componentDidCatch(error, info) {
    console.error("💥 App crashed:", error, info);
    // Optional: You can send this info to Firebase Analytics or a server here
  }

  componentDidUpdate() {
    // Auto restart after 3 seconds
    if (this.state.hasError) {
      console.warn("⏳ Restarting app in 3 seconds...");
      setTimeout(() => {
        console.clear();
        window.location.reload();
      }, 3000);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "white",
            background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
            minHeight: "100vh",
            fontFamily: "Poppins, sans-serif",
          }}
        >
          <h1>💥 App Crash Detected</h1>
          <p>Don't worry! We’re restarting the app automatically...</p>
          <p style={{ opacity: 0.8, marginTop: "10px" }}>
            Last crash at: {this.state.lastCrash}
          </p>
          <div
            style={{
              marginTop: "20px",
              padding: "8px 15px",
              background: "white",
              color: "#333",
              borderRadius: "8px",
              display: "inline-block",
              fontWeight: "600",
            }}
          >
            Reloading in 3 seconds...
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}