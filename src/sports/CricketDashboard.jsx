import React, { useEffect, useState, useLayoutEffect } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  doc,
  getDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { useScorer } from "../context/ScorerContext"; // ✅ Global scorer context

export default function CricketDashboard() {
  // ✅ Context se scorer data lo
  const { uid, accessValid, isReady } = useScorer();

  // ✅ Local states (non-duplicate)
  const [timerText, setTimerText] = useState("");
  const [validTillDate, setValidTillDate] = useState(null);

  const [tournaments, setTournaments] = useState([]);
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("all");

  const [tournamentName, setTournamentName] = useState("");
  const [city, setCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedTournament, setSelectedTournament] = useState("");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");

  // ✅ Timer logic (runs only when validTillDate changes)
  useEffect(() => {
    if (!validTillDate) return;
    const interval = setInterval(() => {
      const now = new Date();
      const diff = validTillDate - now;
      if (diff <= 0) {
        clearInterval(interval);
        setTimerText("⛔ Access Over");
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        if (days > 0) {
          setTimerText(`⏳ Access: ${days} day${days > 1 ? "s" : ""} remaining`);
        } else {
          setTimerText(`⏳ Access: ${hours}h ${mins}m ${secs}s left`);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [validTillDate]);

  // ✅ Real-time Firestore listeners (safe + auto refresh)
  useEffect(() => {
    const tq = query(collection(db, "tournaments"), orderBy("createdAt", "desc"));
    const unsubT = onSnapshot(tq, (snap) => {
      setTournaments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const mq = query(collection(db, "matches"), orderBy("createdAt", "desc"));
    const unsubM = onSnapshot(mq, (snap) => {
      setMatches(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubT();
      unsubM();
    };
  }, []);

  // ✅ Create Tournament
  const createTournament = async () => {
    if (!tournamentName || !city || !startDate || !endDate)
      return alert("⚠️ Fill all fields!");
    await addDoc(collection(db, "tournaments"), {
      name: tournamentName,
      city,
      startDate,
      endDate,
      createdAt: Timestamp.now(),
    });
    setTournamentName("");
    setCity("");
    setStartDate("");
    setEndDate("");
    alert("✅ Tournament Created!");
  };

  // ✅ Create Match
  const createMatch = async () => {
    if (!selectedTournament || !teamA || !teamB)
      return alert("⚠️ Fill all fields!");
    await addDoc(collection(db, "matches"), {
      tournamentId: selectedTournament,
      teamA,
      teamB,
      scoreA: 0,
      scoreB: 0,
      status: "upcoming",
      createdAt: Timestamp.now(),
    });
    setTeamA("");
    setTeamB("");
    alert("✅ Match Created!");
  };

  // ✅ Match Status Controls
  const updateMatchStatus = async (id, newStatus) => {
    await updateDoc(doc(db, "matches", id), { status: newStatus });
    alert(`✅ Match marked as ${newStatus.toUpperCase()}`);
  };

  // ✅ Filtered matches
  const filteredMatches =
    filter === "all" ? matches : matches.filter((m) => m.status === filter);

  // ✅ Conditional UI for access validation
  if (!isReady)
    return (
      <div style={{ textAlign: "center", padding: 40, color: "#555" }}>
        ⏳ Checking scorer access...
      </div>
    );

  if (!accessValid)
    return (
      <div style={{ padding: 60, color: "red", textAlign: "center", fontSize: 18 }}>
        ❌ Access expired or invalid! <br />
        <span style={{ color: "#777" }}>
          Contact <b>RDF Admin</b> to extend your scorer link.
        </span>
      </div>
    );

  // ✅ MAIN UI
  return (
    <div
      style={{
        background: "linear-gradient(120deg, #f5f7fa, #c3e0f7)",
        minHeight: "100vh",
        padding: "30px",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >
        <h1 style={{ color: "#0d47a1", fontWeight: "700" }}>
          🏏 Cricket Scorer Dashboard
        </h1>
        <div
          style={{
            background: timerText.includes("Over") ? "#ffebee" : "#e8f5e9",
            color: timerText.includes("Over") ? "#d32f2f" : "#2e7d32",
            padding: "8px 14px",
            borderRadius: "20px",
            fontWeight: "600",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          {timerText}
          {validTillDate && (
            <div style={{ fontSize: "12px", color: "#555", marginTop: "2px" }}>
              📅 Valid till: {validTillDate.toLocaleString()}
            </div>
          )}
        </div>
      </div>

      {/* CREATE TOURNAMENT + MATCH */}
      <div
        style={{
          display: "flex",
          gap: "30px",
          justifyContent: "center",
          flexWrap: "wrap",
          marginTop: "30px",
        }}
      >
        {/* Tournament Card */}
        <div style={cardStyle}>
          <h3 style={headingStyle}>🏆 Create Tournament</h3>
          <input
            placeholder="Tournament Name"
            value={tournamentName}
            onChange={(e) => setTournamentName(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={inputStyle}
          />
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={inputStyle} />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={inputStyle} />
          <button onClick={createTournament} style={btnStyle}>
            + Create
          </button>
        </div>

        {/* Match Card */}
        <div style={cardStyle}>
          <h3 style={headingStyle}>🎯 Create Match</h3>
          <select
            value={selectedTournament}
            onChange={(e) => setSelectedTournament(e.target.value)}
            style={inputStyle}
          >
            <option value="">Select Tournament</option>
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <input placeholder="Team A" value={teamA} onChange={(e) => setTeamA(e.target.value)} style={inputStyle} />
          <input placeholder="Team B" value={teamB} onChange={(e) => setTeamB(e.target.value)} style={inputStyle} />
          <button onClick={createMatch} style={btnStyle}>
            + Add Match
          </button>
        </div>
      </div>

      {/* MATCH TABLE */}
      <div
        style={{
          marginTop: "50px",
          background: "#fff",
          borderRadius: 16,
          padding: "25px",
          boxShadow: "0 4px 14px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <h3 style={{ color: "#0d47a1" }}>📅 All Matches</h3>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #ccc",
              background: "#fff",
              fontWeight: 500,
            }}
          >
            <option value="all">All</option>
            <option value="upcoming">Upcoming</option>
            <option value="live">Live</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {filteredMatches.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999" }}>No matches yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ background: "#e3f2fd", color: "#0d47a1" }}>
                <th style={thStyle}>#</th>
                <th style={thStyle}>Tournament</th>
                <th style={thStyle}>Team A</th>
                <th style={thStyle}>Team B</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatches.map((m, i) => {
                const tournament = tournaments.find((t) => t.id === m.tournamentId)?.name || "Unknown";
                return (
                  <tr key={m.id} style={{ textAlign: "center" }}>
                    <td style={tdStyle}>{i + 1}</td>
                    <td style={tdStyle}>{tournament}</td>
                    <td style={tdStyle}>{m.teamA}</td>
                    <td style={tdStyle}>{m.teamB}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "12px",
                          background:
                            m.status === "live"
                              ? "#c8e6c9"
                              : m.status === "completed"
                              ? "#ffcdd2"
                              : "#fff9c4",
                          color:
                            m.status === "live"
                              ? "green"
                              : m.status === "completed"
                              ? "red"
                              : "orange",
                          fontWeight: 600,
                        }}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      {m.status === "upcoming" && (
                        <button style={actionBtn} onClick={() => updateMatchStatus(m.id, "live")}>
                          ▶️ Start
                        </button>
                      )}
                      {m.status === "live" && (
                        <button style={endBtn} onClick={() => updateMatchStatus(m.id, "completed")}>
                          ⏹ End
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// 🎨 Styles
const cardStyle = {
  background: "#fff",
  borderRadius: 16,
  padding: 20,
  boxShadow: "0 6px 12px rgba(0,0,0,0.1)",
  width: 320,
};
const headingStyle = { color: "#0d47a1", marginBottom: 10, fontWeight: "600" };
const inputStyle = {
  width: "100%",
  margin: "8px 0",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #ccc",
};
const btnStyle = {
  width: "100%",
  marginTop: "10px",
  background: "#1565c0",
  color: "#fff",
  padding: "10px 12px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "600",
};
const thStyle = { padding: "10px", borderBottom: "1px solid #ddd" };
const tdStyle = { padding: "8px", borderBottom: "1px solid #eee" };
const actionBtn = {
  background: "#4caf50",
  border: "none",
  borderRadius: 6,
  color: "white",
  padding: "5px 10px",
  cursor: "pointer",
};
const endBtn = {
  ...actionBtn,
  background: "#f44336",
};