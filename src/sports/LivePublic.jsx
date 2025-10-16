import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";

export default function LivePublicPro() {
  const [match, setMatch] = useState(null);
  const [sheet, setSheet] = useState(null);
  const { width, height } = useWindowSize();

  // 🟢 Firestore Live Sync
  useEffect(() => {
    const q = query(collection(db, "matches"), where("status", "==", "live"));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) setMatch({ id: snap.docs[0].id, ...snap.docs[0].data() });
      else setMatch(null);
    });
    return () => unsub();
  }, []);

  // 🧠 No Match Fallback
  if (!match)
    return (
      <div style={center}>
        ⚠️ No live match available right now.
        <br />
        <small style={{ color: "#777" }}>Please check again later.</small>
      </div>
    );

  // 🧮 Stats & Calculations
  const rr = match.overs ? (match.runs / match.overs).toFixed(2) : "0.00";
  const reqRR =
    match.target && match.overs < 20
      ? ((match.target - match.runs) / (20 - match.overs)).toFixed(2)
      : "—";
  const winProb =
    match.target && match.runs >= 0
      ? Math.max(
          Math.min((match.runs / match.target) * (match.overs / 20) * 100, 100),
          0
        ).toFixed(1)
      : 50;

  const teamColor =
    match.battingTeam?.toLowerCase().includes("india")
      ? "#1976d2"
      : match.battingTeam?.toLowerCase().includes("australia")
      ? "#fbc02d"
      : "#1565c0";

  const balls = match.timeline || [];
  const matchOver = match.status === "completed" || match.result?.includes("won");

  // 📤 Share Link
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("📎 Match link copied!");
  };

  return (
    <div
      style={{
        ...outer,
        background: `linear-gradient(180deg,${teamColor},#e3f2fd)`,
      }}
    >
      {matchOver && <Confetti width={width} height={height} />}

      {/* 🏏 HEADER */}
      <div style={header}>
        <h2 style={{ margin: 0 }}>🏏 RDF LIVE PRO+</h2>
        <p style={{ margin: 0, fontSize: 13 }}>
          {match.toss ? `Toss: ${match.toss}` : "Toss yet to happen"}
        </p>
      </div>

      {/* ⚡ SCOREBOARD */}
      <div style={scoreCard}>
        <h3 style={teamTitle}>
          {match.teamA} <span style={{ color: "#888" }}>vs</span> {match.teamB}
        </h3>

        <h1 style={mainScore}>
          {match.runs ?? 0}/{match.wickets ?? 0}{" "}
          <span style={{ fontSize: 18 }}>({match.overs ?? 0} ov)</span>
        </h1>

        <div style={infoBar}>
          <span>🎯 Target: {match.target ?? "—"}</span>
          <span>📈 RR: {rr}</span>
          <span>⏳ Req RR: {reqRR}</span>
        </div>

        {match.result && <div style={resultBox}>🏆 {match.result}</div>}
      </div>

      {/* 🌀 AI WIN GAUGE */}
      <div style={gaugeCard}>
        <div style={{ width: 100, height: 100, margin: "0 auto" }}>
          <CircularProgressbar
            value={winProb}
            text={`${winProb}%`}
            styles={buildStyles({
              textColor: "#0d47a1",
              pathColor: "#43a047",
              trailColor: "#c8e6c9",
            })}
          />
        </div>
        <p style={{ textAlign: "center", marginTop: 10 }}>
          AI Win Prediction: <b>{match.battingTeam}</b>
        </p>
      </div>

      {/* 🎯 LAST 6 BALLS */}
      <div style={ballsBox}>
        <h4>Last 6 Balls</h4>
        <div style={ballsRow}>
          <AnimatePresence>
            {balls.slice(-6).map((b, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={ballTag(b.action)}
              >
                {b.action.includes("Wicket")
                  ? "W"
                  : b.action.includes("Wide")
                  ? "WD"
                  : b.action.includes("No Ball")
                  ? "NB"
                  : b.action.replace(/\D/g, "") || "•"}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 📍 CONTROL BUTTONS */}
      <div style={buttonRow}>
        <button style={btn} onClick={() => setSheet("insight")}>
          📊 Insights
        </button>
        <button style={btn} onClick={() => setSheet("commentary")}>
          🎙 Commentary
        </button>
        <button style={btn} onClick={() => setSheet("history")}>
          📘 Ball History
        </button>
        <button style={btn} onClick={copyLink}>
          🔗 Share
        </button>
      </div>

      {/* 📜 BOTTOM SHEET */}
      <AnimatePresence>
        {sheet && (
          <motion.div
            style={bottomSheet}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35 }}
          >
            <div style={sheetHeader}>
              <b>
                {sheet === "insight"
                  ? "📊 Match Insights"
                  : sheet === "commentary"
                  ? "🎙 Live Commentary"
                  : "📘 Every Ball Timeline"}
              </b>
              <span style={{ cursor: "pointer" }} onClick={() => setSheet(null)}>
                ✖
              </span>
            </div>

            <div style={{ padding: 15, maxHeight: "65vh", overflowY: "auto" }}>
              {sheet === "insight" && (
                <>
                  <p>Batting: <b>{match.battingTeam}</b></p>
                  <p>Bowling: <b>{match.bowlingTeam}</b></p>
                  <p>Projected Score: <b>{((match.runs / match.overs) * 20).toFixed(0)}</b></p>
                  <p>Momentum: <b>{winProb > 60 ? match.battingTeam : match.bowlingTeam}</b></p>
                </>
              )}

              {sheet === "commentary" && (
                <>
                  {balls.slice(-10).reverse().map((b, i) => (
                    <div key={i} style={timelineLine}>
                      🕒 <b>{b.ball}</b> — {b.action}
                    </div>
                  ))}
                </>
              )}

              {sheet === "history" && (
                <>
                  {balls.length ? (
                    balls
                      .slice()
                      .reverse()
                      .map((b, i) => (
                        <div key={i} style={timelineFull}>
                          <b>Over {b.ball}</b> — {b.action} | 🏏 {b.batsman || "—"} | 🎯 {b.bowler || "—"}
                        </div>
                      ))
                  ) : (
                    <p>No ball history available</p>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={footer}>⚡ Powered by <b>Run Difference Fantasy</b></div>
    </div>
  );
}

//
// 🎨 STYLES
//
const outer = { minHeight: "100vh", fontFamily: "Poppins, sans-serif", padding: 20, color: "#fff" };
const header = { textAlign: "center", marginBottom: 10 };
const scoreCard = { background: "#fff", color: "#000", borderRadius: 16, padding: 20, textAlign: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.15)" };
const teamTitle = { fontSize: 18, color: "#0d47a1" };
const mainScore = { fontSize: 48, color: "#1b5e20", fontWeight: 700, margin: 10 };
const infoBar = { display: "flex", justifyContent: "space-around", flexWrap: "wrap", fontSize: 13 };
const resultBox = { background: "#e3f2fd", padding: 8, borderRadius: 10, marginTop: 8, color: "#0d47a1", fontWeight: 600 };
const gaugeCard = { background: "#fff", color: "#000", borderRadius: 16, padding: 20, marginTop: 15, textAlign: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.15)" };
const ballsBox = { background: "#fff", color: "#000", borderRadius: 14, padding: 12, marginTop: 15, textAlign: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.15)" };
const ballsRow = { display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" };
const ballTag = (a) => ({ background: a.includes("Wicket") ? "#e53935" : a.includes("No Ball") || a.includes("Wide") ? "#ffb300" : "#2e7d32", color: "#fff", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", fontWeight: 700 });
const buttonRow = { display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: 10, marginTop: 20 };
const btn = { background: "#1565c0", color: "#fff", border: "none", borderRadius: 8, padding: "10px 14px", fontWeight: 600, cursor: "pointer", flex: 1, minWidth: 100 };
const bottomSheet = { position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", color: "#000", borderTopLeftRadius: 16, borderTopRightRadius: 16, boxShadow: "0 -4px 10px rgba(0,0,0,0.25)", zIndex: 999 };
const sheetHeader = { display: "flex", justifyContent: "space-between", padding: "10px 20px", borderBottom: "1px solid #ddd", background: "#e3f2fd" };
const timelineLine = { fontSize: 14, borderBottom: "1px solid #eee", padding: "6px 0" };
const timelineFull = { fontSize: 14, borderBottom: "1px solid #eee", padding: "6px 0", lineHeight: 1.5 };
const footer = { textAlign: "center", marginTop: 30, fontSize: 13, opacity: 0.9 };
const center = { textAlign: "center", padding: 60, color: "#555" };