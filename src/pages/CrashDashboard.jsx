import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";

export default function CrashDashboard() {
  const [logs, setLogs] = useState([]);
  const [syncTime, setSyncTime] = useState("");
  const [loading, setLoading] = useState(true);

  // 🧩 Realtime listener
  useEffect(() => {
    const q = query(collection(db, "crash_logs"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLogs(data);
      setSyncTime(new Date().toLocaleTimeString());
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 🗑️ Delete a single log
  const deleteLog = async (id) => {
    if (window.confirm("Delete this crash log?")) {
      await deleteDoc(doc(db, "crash_logs", id));
    }
  };

  // 🧹 Clear all logs
  const clearAllLogs = async () => {
    if (window.confirm("Are you sure you want to clear ALL crash logs?")) {
      for (const log of logs) {
        await deleteDoc(doc(db, "crash_logs", log.id));
      }
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 font-sans">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-red-600 flex items-center gap-2">
          🚨 Crash Monitor Dashboard
        </h2>

        {/* Realtime sync indicator */}
        <div className="flex items-center gap-3 text-sm">
          <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-gray-500">Synced at {syncTime}</span>
        </div>
      </div>

      {/* Top Controls */}
      <div className="flex justify-between mb-4">
        <p className="text-gray-600">
          Total Logs:{" "}
          <b className="text-purple-600">{logs.length || "0"}</b>
        </p>

        {logs.length > 0 && (
          <button
            onClick={clearAllLogs}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow transition"
          >
            🧹 Clear All Logs
          </button>
        )}
      </div>

      {/* Logs List */}
      {loading ? (
        <p className="text-gray-500 italic">Loading crash data...</p>
      ) : logs.length === 0 ? (
        <p className="text-gray-500 italic">✅ No crashes logged yet</p>
      ) : (
        <div className="space-y-5">
          {logs.map((log, index) => (
            <div
              key={log.id}
              className="bg-white rounded-xl p-4 shadow-md border-l-4 border-red-500 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">
                  #{index + 1} • {log.page || "Unknown Page"}
                </h3>
                <span className="text-xs text-gray-500">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>

              <p className="text-sm mt-2 text-gray-700">
                <b>Error:</b> {log.error}
              </p>

              {log.info && (
                <details className="mt-2">
                  <summary className="text-sm text-blue-600 cursor-pointer font-medium">
                    View Stack Trace
                  </summary>
                  <pre className="bg-gray-100 p-2 mt-1 rounded text-xs overflow-x-auto">
                    {log.info}
                  </pre>
                </details>
              )}

              <button
                onClick={() => deleteLog(log.id)}
                className="mt-3 text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md transition"
              >
                🗑 Delete Log
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}