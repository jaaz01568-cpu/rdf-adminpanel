import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { useScorer } from "../context/ScorerContext"; // ✅ Access context

export default function MyMatches() {
  // 🧩 All hooks must be at the top level (always)
  const { uid, accessValid, isReady } = useScorer();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [filter, setFilter] = useState("all");

  // 🔄 Firestore realtime fetch
  useEffect(() => {
    // ✅ Hooks safe placement: condition inside effect
    if (!uid) return;

    const tq = query(collection(db, "tournaments"), orderBy("createdAt", "desc"));
    const unsubT = onSnapshot(tq, (snap) =>
      setTournaments(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const mq = query(collection(db, "matches"), orderBy("createdAt", "desc"));
    const unsubM = onSnapshot(mq, (snap) =>
      setMatches(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    return () => {
      unsubT();
      unsubM();
    };
  }, [uid]); // ✅ Hook dependency clean

  // 🧠 Conditional rendering happens AFTER all hooks (important!)
  if (!isReady)
    return (
      <div style={{ textAlign: "center", padding: 40, color: "gray" }}>
        ⏳ Checking scorer access...
      </div>
    );

  if (!accessValid)
    return (
      <div style={{ textAlign: "center", padding: 40, color: "red" }}>
        ❌ Access expired or invalid! <br />
        Contact RDF Admin to extend scorer access.
      </div>
    );

  // 🔍 Filter logic
  const filteredMatches =
    filter === "all" ? matches : matches.filter((m) => m.status === filter);

  // 🏁 Match Status Update
  const updateMatchStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "matches", id), { status: newStatus });
      alert(`✅ Match marked as ${newStatus.toUpperCase()}`);
    } catch (err) {
      console.error("Error updating status:", err);
      alert("⚠️ Error updating match status.");
    }
  };

  // 📊 Stats Summary
  const total = matches.length;
  const liveCount = matches.filter((m) => m.status === "live").length;
  const upcomingCount = matches.filter((m) => m.status === "upcoming").length;
  const completedCount = matches.filter((m) => m.status === "completed").length;

  // ✅ Main Render UI
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f3f7ff, #dce9f9)",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* LEFT SIDEBAR */}
      <div
        style={{
          width: "260px",
          background: "#0d47a1",
          color: "#fff",
          padding: "25px 18px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderTopRightRadius: "20px",
          borderBottomRightRadius: "20px",
        }}
      >
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 10 }}>🏏 My Matches</h2>

          {/* Filter Buttons */}
          <div style={{ marginTop: 20 }}>
            <button
              onClick={() => setFilter("all")}
              style={filterBtn(filter === "all")}
            >
              📋 All Matches
            </button>
            <button
              onClick={() => setFilter("upcoming")}
              style={filterBtn(filter === "upcoming")}
            >
              ⏳ Upcoming
            </button>
            <button
              onClick={() => setFilter("live")}
              style={filterBtn(filter === "live")}
            >
              🟢 Live Matches
            </button>
            <button
              onClick={() => setFilter("completed")}
              style={filterBtn(filter === "completed")}
            >
              🔴 Completed
            </button>
          </div>
        </div>

        {/* 📊 Stats Summary */}
        <div
          style={{
            background: "rgba(255,255,255,0.1)",
            borderRadius: "10px",
            padding: "15px",
            fontSize: 13,
            lineHeight: 1.6,
            color: "#e3f2fd",
          }}
        >
          <b>📈 Stats Summary</b>
          <hr style={{ opacity: 0.3 }} />
          <div>Total Matches: {total}</div>
          <div>Live: {liveCount}</div>
          <div>Upcoming: {upcomingCount}</div>
          <div>Completed: {completedCount}</div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          padding: "30px 40px",
          overflowY: "auto",
          height: "100vh",
        }}
      >
        <h2 style={{ color: "#0d47a1", marginBottom: 10 }}>
          {filter === "all"
            ? "📋 All Matches"
            : filter === "upcoming"
            ? "⏳ Upcoming Matches"
            : filter === "live"
            ? "🟢 Live Matches"
            : "🔴 Completed Matches"}
        </h2>

        {filteredMatches.length === 0 ? (
          <div style={{ color: "#777", marginTop: 50, textAlign: "center" }}>
            No matches found.
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "20px",
              marginTop: "20px",
              paddingBottom: "50px",
            }}
          >
            {filteredMatches.map((match) => {
              const tournament =
                tournaments.find((t) => t.id === match.tournamentId)?.name ||
                "Unknown";

              const createdAt = match.createdAt?.toDate
                ? match.createdAt.toDate()
                : new Date(match.createdAt);

              const winner =
                match.status === "completed"
                  ? match.scoreA > match.scoreB
                    ? match.teamA
                    : match.scoreB > match.scoreA
                    ? match.teamB
                    : "Draw"
                  : null;

              return (
                <div
                  key={match.id}
                  style={matchCard(match.status)}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "translateY(-3px)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "translateY(0px)")
                  }
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h4 style={{ margin: 0 }}>{tournament}</h4>
                    <span style={statusTag(match.status)}>{match.status}</span>
                  </div>

                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 15,
                      fontWeight: 500,
                      color: "#0d47a1",
                    }}
                  >
                    {match.teamA} <b>vs</b> {match.teamB}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      marginTop: 5,
                      color: "#555",
                    }}
                  >
                    🕒 {createdAt.toLocaleString()}
                  </div>

                  {/* 🏆 Completed Match Result */}
                  {match.status === "completed" && (
                    <div
                      style={{
                        background: "#f9f9f9",
                        borderRadius: 8,
                        padding: "8px 10px",
                        marginTop: 10,
                        fontSize: 13,
                        color: "#333",
                      }}
                    >
                      <b>Result:</b>{" "}
                      {winner === "Draw" ? (
                        "Match Drawn"
                      ) : (
                        <>
                          🏆 {winner} won by{" "}
                          {Math.abs(match.scoreA - match.scoreB)} runs
                        </>
                      )}
                    </div>
                  )}

                  <div style={{ marginTop: 15, display: "flex", gap: "8px" }}>
                    {match.status === "upcoming" && (
                      <button
                        style={startBtn}
                        onClick={() => updateMatchStatus(match.id, "live")}
                      >
                        ▶️ Start
                      </button>
                    )}
                    {match.status === "live" && (
                      <button
                        style={endBtn}
                        onClick={() => updateMatchStatus(match.id, "completed")}
                      >
                        ⏹ End
                      </button>
                    )}
                    <button
                      style={viewBtn}
                      onClick={() => navigate(`/cricket/match/${match.id}`)}
                    >
                      🔍 View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// 🎨 Styles
const filterBtn = (active) => ({
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "10px 14px",
  border: "none",
  borderRadius: "8px",
  background: active ? "#1976d2" : "transparent",
  color: "#fff",
  fontWeight: 500,
  marginBottom: "8px",
  cursor: "pointer",
  transition: "0.3s",
});

const matchCard = (status) => ({
  background: "#fff",
  borderRadius: "14px",
  padding: "18px 22px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
  borderLeft: `5px solid ${
    status === "live" ? "#4caf50" : status === "completed" ? "#f44336" : "#ffb300"
  }`,
  transition: "all 0.2s ease",
});

const statusTag = (status) => ({
  background:
    status === "live"
      ? "#c8e6c9"
      : status === "completed"
      ? "#ffcdd2"
      : "#fff9c4",
  color:
    status === "live"
      ? "green"
      : status === "completed"
      ? "red"
      : "orange",
  padding: "3px 8px",
  borderRadius: 10,
  fontSize: 12,
  fontWeight: 600,
});

const startBtn = {
  background: "#43a047",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "6px 10px",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
};
const endBtn = {
  ...startBtn,
  background: "#e53935",
};
const viewBtn = {
  ...startBtn,
  background: "#1565c0",
};