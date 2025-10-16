import React, { useEffect, useState } from "react";
import { onSnapshot, collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export default function FirebaseStatusBar() {
  const [status, setStatus] = useState("checking");
  const [cacheStatus, setCacheStatus] = useState("idle");
  const [lastSynced, setLastSynced] = useState(null);
  const [color, setColor] = useState("#9E9E9E");
  const [loading, setLoading] = useState(false);

  // ✅ Check network connectivity
  const updateNetworkStatus = () => {
    if (navigator.onLine) {
      setCacheStatus("online");
    } else {
      setCacheStatus("offline");
    }
  };

  // ✅ Firebase realtime monitor
  useEffect(() => {
    updateNetworkStatus();
    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);

    const unsub = onSnapshot(
      collection(db, "healthCheck"),
      () => {
        setStatus("connected");
        setColor("#4CAF50");
        setLastSynced(new Date().toLocaleTimeString());
      },
      (err) => {
        console.error("🔥 Firestore connection error:", err);
        setStatus("disconnected");
        setColor("#F44336");
      }
    );

    return () => {
      unsub();
      window.removeEventListener("online", updateNetworkStatus);
      window.removeEventListener("offline", updateNetworkStatus);
    };
  }, []);

  // ✅ Manual Reconnect Button
  const handleManualSync = async () => {
    try {
      setLoading(true);
      await getDocs(collection(db, "healthCheck"));
      setStatus("connected");
      setColor("#4CAF50");
      setLastSynced(new Date().toLocaleTimeString());
      setLoading(false);
    } catch (err) {
      console.error("🔴 Manual Firebase Check Failed:", err);
      setStatus("disconnected");
      setColor("#F44336");
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: color,
        color: "white",
        textAlign: "center",
        padding: "6px 0",
        fontSize: "14px",
        fontWeight: 600,
        letterSpacing: "0.5px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "15px",
        transition: "0.4s",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Status Messages */}
      {status === "checking" && "🟡 Checking Firebase Connection..."}
      {status === "connected" && cacheStatus === "online" && "🟢 Firebase Live & Synced"}
      {status === "connected" && cacheStatus === "offline" && "🟠 Offline Mode (Sync Pending)"}
      {status === "disconnected" && "🔴 Firebase Disconnected — Retrying Automatically"}

      {/* Last Synced Time */}
      {lastSynced && (
        <span style={{ fontSize: "12px", color: "#fff9", fontWeight: "400" }}>
          ⏱ Last Sync: {lastSynced}
        </span>
      )}

      {/* Manual Retry Button */}
      <button
        onClick={handleManualSync}
        disabled={loading}
        style={{
          background: "#fff",
          color: color,
          border: "none",
          borderRadius: "5px",
          padding: "3px 10px",
          fontWeight: "600",
          cursor: "pointer",
          transition: "0.3s",
        }}
      >
        {loading ? "Syncing..." : "↻ Retry"}
      </button>
    </div>
  );
}