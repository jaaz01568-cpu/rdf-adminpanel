import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";

export default function ScorerHistory() {
  const [history, setHistory] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "scorers"), (snap) => {
      const docs = snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((s) => s.status === "deleted" || !s.link);
      setHistory(docs);
      setLastUpdated(new Date().toLocaleTimeString());
    });
    return () => unsub();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>🕒 Scorer History (Expired / Deleted)</h2>
      <p>All scorers whose access links are no longer active.</p>

      <p style={{ fontSize: 12, color: "gray" }}>Last Updated: {lastUpdated}</p>

      {history.length === 0 ? (
        <p>No history records yet.</p>
      ) : (
        <ul>
          {history.map((s) => (
            <li
              key={s.id}
              style={{
                marginBottom: 12,
                padding: 10,
                border: "1px solid #ddd",
                borderRadius: 6,
              }}
            >
              <strong>{s.name}</strong> ({s.sport}) — UID: {s.uid}
              <br />
              <small>
                Valid From: {s.validFrom || "N/A"} | Valid Till:{" "}
                {s.validTill || "N/A"} | Created: {s.createdAt || "N/A"}
              </small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}