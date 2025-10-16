import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc, addDoc, collection } from "firebase/firestore";

export default function ScorerPanel() {
  const [searchParams] = useSearchParams();
  const [scorer, setScorer] = useState(null);
  const [status, setStatus] = useState("loading");
  const [tournamentName, setTournamentName] = useState("");
  const [matchData, setMatchData] = useState({
    teamA: "",
    teamB: "",
    overs: "",
  });

  const uid = searchParams.get("uid");

  // Fetch scorer data
  useEffect(() => {
    const fetchScorer = async () => {
      try {
        const ref = doc(db, "scorers", uid);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          setStatus("invalid");
          return;
        }

        const data = snap.data();
        const today = new Date();

        // Handle date format properly
        let validTillDate;
        if (typeof data.validTill === "string") {
          validTillDate = new Date(data.validTill);
        } else if (data.validTill?.seconds) {
          validTillDate = new Date(data.validTill.seconds * 1000);
        }

        if (today <= validTillDate) {
          setScorer(data);
          setStatus("granted");
        } else {
          setStatus("expired");
        }
      } catch (err) {
        console.error(err);
        setStatus("error");
      }
    };

    fetchScorer();
  }, [uid]);

  // Handle Tournament Creation
  const handleCreateTournament = async () => {
    if (!tournamentName.trim()) return alert("Enter Tournament Name");
    await addDoc(collection(db, "tournaments"), {
      name: tournamentName,
      scorerUID: uid,
      sport: scorer.sport,
      createdAt: new Date().toISOString(),
    });
    alert("✅ Tournament created successfully!");
    setTournamentName("");
  };

  // Handle Match Creation
  const handleCreateMatch = async () => {
    const { teamA, teamB, overs } = matchData;
    if (!teamA || !teamB || !overs)
      return alert("Please fill all match details");

    await addDoc(collection(db, "matches"), {
      teamA,
      teamB,
      overs,
      scorerUID: uid,
      tournament: tournamentName || "Unassigned",
      sport: scorer.sport,
      createdAt: new Date().toISOString(),
    });

    alert("🏏 Match created successfully!");
    setMatchData({ teamA: "", teamB: "", overs: "" });
  };

  // UI states
  if (status === "loading")
    return <Center text="⏳ Verifying scorer access..." />;
  if (status === "invalid")
    return <Center text="❌ Invalid Scorer Link" color="red" />;
  if (status === "expired")
    return <Center text="⏰ Access Expired! Contact Admin." color="orange" />;
  if (status === "error")
    return <Center text="⚠️ Something went wrong!" color="red" />;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>{scorer.sport} Scorer Panel</h2>
        <p style={styles.success}>✅ Access Verified</p>
        <p><strong>Scorer:</strong> {scorer.name}</p>
        <p><strong>UID:</strong> {scorer.uid}</p>
        <p><strong>Valid Till:</strong> {scorer.validTill}</p>

        <hr style={{ margin: "20px 0" }} />

        <div style={styles.section}>
          <h3>🏆 Create Tournament</h3>
          <input
            placeholder="Tournament Name"
            value={tournamentName}
            onChange={(e) => setTournamentName(e.target.value)}
            style={styles.input}
          />
          <button style={styles.button} onClick={handleCreateTournament}>
            Create Tournament
          </button>
        </div>

        <div style={styles.section}>
          <h3>🏏 Create Match</h3>
          <input
            placeholder="Team A"
            value={matchData.teamA}
            onChange={(e) => setMatchData({ ...matchData, teamA: e.target.value })}
            style={styles.input}
          />
          <input
            placeholder="Team B"
            value={matchData.teamB}
            onChange={(e) => setMatchData({ ...matchData, teamB: e.target.value })}
            style={styles.input}
          />
          <input
            placeholder="Overs"
            value={matchData.overs}
            onChange={(e) => setMatchData({ ...matchData, overs: e.target.value })}
            style={styles.input}
          />
          <button style={styles.button} onClick={handleCreateMatch}>
            Create Match
          </button>
        </div>
      </div>
    </div>
  );
}

// Center Component for messages
function Center({ text, color = "white" }) {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #1F1C2C, #928DAB)",
        color,
        fontSize: 20,
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
}

// Styles
const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #1F1C2C, #928DAB)",
  },
  card: {
    width: "90%",
    maxWidth: 500,
    background: "#fff",
    borderRadius: 15,
    padding: 25,
    boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
    textAlign: "center",
  },
  title: {
    fontSize: 22,
    color: "#333",
    marginBottom: 10,
  },
  success: {
    color: "#4CAF50",
    fontWeight: "bold",
  },
  section: {
    marginTop: 20,
    textAlign: "left",
  },
  input: {
    display: "block",
    width: "100%",
    marginBottom: 10,
    padding: 10,
    borderRadius: 6,
    border: "1px solid #ccc",
  },
  button: {
    background: "#6A11CB",
    color: "#fff",
    padding: "10px 20px",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
};