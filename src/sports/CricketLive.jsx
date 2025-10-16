// 🏏 RDF Pro Scorer — FINAL BUILD v2
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  doc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  arrayUnion,
} from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { useScorer } from "../context/ScorerContext";

export default function CricketLive() {
  const scorerCtx = useScorer?.() || {};
  const { accessValid = true, isReady = true } = scorerCtx;

  const [match, setMatch] = useState(null);
  const [popup, setPopup] = useState(null);
  const [freeHit, setFreeHit] = useState(false);
  const [prediction, setPrediction] = useState(50);
  const [animatePred, setAnimatePred] = useState(50);

  // 🔄 Live match listener
  useEffect(() => {
    if (!isReady || !accessValid) return;
    const q = query(collection(db, "matches"), where("status", "==", "live"));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) setMatch({ id: snap.docs[0].id, ...snap.docs[0].data() });
      else setMatch(null);
    });
    return () => unsub();
  }, [isReady, accessValid]);

  const updateMatch = async (data) => {
    if (!match?.id) return;
    await updateDoc(doc(db, "matches", match.id), data);
  };

  // 🧮 Proper over logic
  const updateBallCount = async (action, reverse = false) => {
    if (!match?.id) return;
    let overs = match.overs ?? 0;
    let balls = Math.round((overs - Math.floor(overs)) * 10);
    const isLegal = !["Wide", "No Ball"].includes(action);

    if (isLegal) {
      if (!reverse) balls += 1;
      else if (balls > 0) balls -= 1;

      if (balls >= 6) {
        overs = Math.floor(overs) + 1;
        balls = 0;
      } else {
        overs = Math.floor(overs) + balls / 10;
      }
    }
    await updateDoc(doc(db, "matches", match.id), { overs });
  };

  // 🧠 AI Prediction smooth animation
  useEffect(() => {
    if (!match) return;
    const rr = match.overs > 0 ? match.runs / match.overs : 0;
    const reqRR =
      match.target && match.overs < 20
        ? (match.target - match.runs) / (20 - match.overs)
        : 0;
    let winProb = 50;
    if (match.target && match.status === "live") {
      winProb =
        rr > reqRR
          ? 70 - match.wickets * 3
          : 30 - match.wickets * 2 + rr * 2 - reqRR * 1.5;
    }
    const newVal = Math.max(5, Math.min(95, Math.round(winProb)));
    setPrediction(newVal);
  }, [match?.runs, match?.overs, match?.wickets]);

  // smooth animation
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatePred((prev) => prev + (prediction - prev) * 0.1);
    }, 100);
    return () => clearInterval(interval);
  }, [prediction]);

  // 🏁 Result check
  useEffect(() => {
    if (!match || match.status !== "live") return;
    const checkResult = async () => {
      if (!match.target) return;

      if (match.runs >= match.target) {
        const winner = match.battingTeam;
        const result = `${winner} 🏆 won by ${10 - (match.wickets ?? 0)} wickets`;
        await updateMatch({ result });
        setPopup(result);
        setTimeout(() => setPopup(null), 4000);
      } else if (match.wickets >= 10) {
        const winner = match.bowlingTeam;
        const margin = (match.target ?? 0) - (match.runs ?? 0);
        const result = `${winner} 🏆 won by ${margin} runs`;
        await updateMatch({ result });
        setPopup(result);
        setTimeout(() => setPopup(null), 4000);
      }
    };
    checkResult();
  }, [match?.runs, match?.wickets]);

  if (!match)
    return <div style={{ textAlign: "center", padding: 40 }}>⚠️ No live match</div>;

  const rr = match.overs > 0 ? (match.runs / match.overs).toFixed(2) : "0.00";
  const reqRR =
    match.target && match.overs < 20
      ? ((match.target - match.runs) / (20 - match.overs)).toFixed(2)
      : "—";

  // 📤 Legal action handler
  const handleLegalBall = async (runs, action, wicket = false) => {
    const isTeamA = match.battingTeam === match.teamA;
    const timeline = match.timeline ? [...match.timeline] : [];
    timeline.push({ action, ts: Date.now() });

    // Reset timeline every 6 balls
    const legalBalls = timeline.filter(
      (b) => !b.action.includes("Wide") && !b.action.includes("No Ball")
    ).length;
    const newTimeline = legalBalls >= 6 ? [] : timeline;

    await updateMatch({
      runs: (match.runs ?? 0) + runs,
      wickets: wicket ? (match.wickets ?? 0) + 1 : match.wickets ?? 0,
      [isTeamA ? "scoreA" : "scoreB"]:
        ((isTeamA ? match.scoreA : match.scoreB) ?? 0) + runs,
      timeline: newTimeline,
    });

    await updateBallCount(action);
  };

  // 🎨 UI
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg,#2196f3,#bbdefb)",
        fontFamily: "Poppins,sans-serif",
        padding: "25px 15px 120px",
        color: "#000",
        position: "relative",
      }}
    >
      {/* 🧠 AI Prediction Circle */}
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: `conic-gradient(#4caf50 ${animatePred}%, #f44336 0%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 800,
          fontSize: 18,
          border: "3px solid #fff",
        }}
      >
        {Math.round(animatePred)}%<br />Win
      </div>

      <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 800 }}>
        {match.teamA} vs {match.teamB}
      </h2>

      {/* Toss section */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          background: "rgba(255,255,255,0.9)",
          borderRadius: 10,
          padding: 10,
          margin: "0 auto",
          maxWidth: 400,
        }}
      >
        <select
          value={match.tossWinner || ""}
          onChange={(e) => updateMatch({ tossWinner: e.target.value })}
          style={{ flex: 1, padding: 8, fontWeight: 700 }}
        >
          <option value="">Toss Winner</option>
          <option value={match.teamA}>{match.teamA}</option>
          <option value={match.teamB}>{match.teamB}</option>
        </select>
        <select
          onChange={(e) => {
            const decision = e.target.value;
            const winner = match.tossWinner;
            if (winner && decision)
              updateMatch({
                toss: `${winner} chose ${decision.toLowerCase()}`,
                battingTeam:
                  decision === "Batting"
                    ? winner
                    : winner === match.teamA
                    ? match.teamB
                    : match.teamA,
                bowlingTeam:
                  decision === "Batting"
                    ? winner === match.teamA
                      ? match.teamB
                      : match.teamA
                    : winner,
              });
          }}
          style={{ flex: 1, padding: 8, fontWeight: 700 }}
        >
          <option value="">Decision</option>
          <option value="Batting">Batting</option>
          <option value="Bowling">Bowling</option>
        </select>
      </div>

      {/* Score Box */}
      <div
        style={{
          background: "rgba(255,255,255,0.95)",
          padding: 20,
          borderRadius: 16,
          textAlign: "center",
          maxWidth: 400,
          margin: "20px auto",
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
        }}
      >
        {match.toss && (
          <p
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: "#0d47a1",
              textDecoration: "underline",
            }}
          >
            {match.toss}
          </p>
        )}

        <h1 style={{ fontSize: 42, fontWeight: 800, color: "#1b5e20" }}>
          {match.battingTeam} {match.runs}/{match.wickets}{" "}
          <span style={{ fontSize: 20 }}>({match.overs} ov)</span>
        </h1>
        <p style={{ fontWeight: 600 }}>
          🎯 Target: {match.target ?? "—"} | RR: {rr} | Req RR: {reqRR}
        </p>

        {/* History */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 10,
          }}
        >
          {match.timeline &&
            match.timeline
              .filter(
                (b) => !b.action.includes("Wide") && !b.action.includes("No Ball")
              )
              .slice(-6)
              .map((b, i) => (
                <div
                  key={i}
                  style={{
                    background: "#0d47a1",
                    color: "#fff",
                    padding: "6px 10px",
                    borderRadius: 8,
                    fontWeight: 700,
                  }}
                >
                  {b.action.replace("Run", "")}
                </div>
              ))}
        </div>
      </div>

      {/* Buttons Section */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 10,
        }}
      >
        {[0, 1, 2, 3, 4, 6].map((r) => (
          <button
            key={r}
            onClick={() => handleLegalBall(r, `${r} Run`)}
            style={{
              background: "#4caf50",
              color: "#fff",
              fontWeight: 800,
              fontSize: 16,
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            +{r}
          </button>
        ))}

        <button
          onClick={() =>
            updateMatch({
              runs: (match.runs ?? 0) + 1,
              timeline: arrayUnion({ action: "Wide", ts: Date.now() }),
            })
          }
          style={{
            background: "#ffeb3b",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          Wide
        </button>

        <button
          onClick={() =>
            updateMatch({
              runs: (match.runs ?? 0) + 1,
              timeline: arrayUnion({ action: "No Ball", ts: Date.now() }),
            })
          }
          style={{
            background: "#ff9800",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          No Ball
        </button>

        <button
          onClick={() => handleLegalBall(0, "Wicket", true)}
          style={{
            background: "#e53935",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          Wicket
        </button>

        <button
          onClick={() => handleLegalBall(0, "Run Out", true)}
          style={{
            background: "#ef5350",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          Run Out
        </button>

        {/* Undo */}
        <button
          onClick={async () => {
            if (!match.timeline?.length) return;
            const tl = [...match.timeline];
            const last = tl.pop();
            let newRuns = match.runs ?? 0;
            let newWickets = match.wickets ?? 0;

            if (last.action.includes("Run")) {
              const val = parseInt(last.action) || 0;
              newRuns = Math.max(newRuns - val, 0);
              await updateBallCount(last.action, true);
            } else if (["Wicket", "Run Out"].includes(last.action)) {
              newWickets = Math.max(newWickets - 1, 0);
              await updateBallCount(last.action, true);
            } else if (["Wide", "No Ball"].includes(last.action)) {
              newRuns = Math.max(newRuns - 1, 0);
            }

            await updateMatch({ timeline: tl, runs: newRuns, wickets: newWickets });
          }}
          style={{
            background: "#9e9e9e",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          Undo
        </button>

        {/* + / - Run */}
        <button
          onClick={() => updateMatch({ runs: (match.runs ?? 0) + 1 })}
          style={{
            background: "#2196f3",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          + Run
        </button>

        <button
          onClick={() =>
            updateMatch({ runs: Math.max((match.runs ?? 0) - 1, 0) })
          }
          style={{
            background: "#1565c0",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          - Run
        </button>

        {/* Result */}
        <button
          onClick={async () => {
            const result =
              match.runs >= match.target
                ? `${match.battingTeam} 🏆 won by ${10 - (match.wickets ?? 0)} wickets`
                : `${match.bowlingTeam} 🏆 won by ${
                    (match.target ?? 0) - (match.runs ?? 0)
                  } runs`;
            await updateMatch({ result });
            setPopup(result);
          }}
          style={{
            background: "#1976d2",
            color: "#fff",
            fontWeight: 800,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          Result
        </button>
      </div>
    </div>
  );
}