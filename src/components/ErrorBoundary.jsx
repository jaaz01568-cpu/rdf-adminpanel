import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("❌ Error caught by ErrorBoundary:", error, info);
  }

  handleReload = () => {
    window.location.reload(); // 🔁 Reload app if crash occurs
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            textAlign: "center",
            marginTop: "10%",
            fontFamily: "sans-serif",
          }}
        >
          <h2>⚠️ Oops! Something went wrong.</h2>
          <p style={{ color: "gray" }}>
            The app faced an error. Click below to reload.
          </p>
          <button
            onClick={this.handleReload}
            style={{
              padding: "10px 20px",
              fontSize: "16px",
              backgroundColor: "#1976d2",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              marginTop: "10px",
            }}
          >
            🔁 Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;