import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { db } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function ScorerAccess() {
  const [searchParams] = useSearchParams();
  const [scorerData, setScorerData] = useState(null);
  const [status, setStatus] = useState("loading");

  const uid = searchParams.get("uid");

  useEffect(() => {
    const fetchScorer = async () => {
      try {
        if (!uid) {
          setStatus("invalid");
          return;
        }

        // 🔍 Find scorer by UID (not doc ID)
        const q = query(collection(db, "scorers"), where("uid", "==", uid));
        const snap = await getDocs(q);

        if (snap.empty) {
          setStatus("invalid");
          return;
        }

        const data = snap.docs[0].data();

        const today = new Date();
        const [datePart] = data.validTill.split(" ");
        const [day, month, year] = datePart.split("-");
        const validTillDate = new Date(`${year}-${month}-${day}`);

        if (today <= validTillDate) {
          setScorerData(data);
          setStatus("granted");
        } else {
          setStatus("expired");
        }
      } catch (err) {
        console.error("Error:", err);
        setStatus("error");
      }
    };

    fetchScorer();
  }, [uid]);

  if (status === "loading") return <Center text="⏳ Checking access..." />;
  if (status === "invalid") return <Center text="❌ Invalid UID or link!" />;
  if (status === "expired") return <Center text="⏰ Access expired! Contact Admin." />;
  if (status === "error") return <Center text="⚠️ Something went wrong." />;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>{scorerData.sport} Scorer Access</h2>
        <p style={styles.success}>✅ Access Granted</p>

        <p><strong>Scorer Name:</strong> {scorerData.name}</p>
        <p><strong>UID:</strong> {scorerData.uid}</p>

        <a href={scorerData.link} target="_blank" rel="noreferrer" style={styles.link}>
          {scorerData.link}
        </a>

        <p><strong>Valid From:</strong> {scorerData.validFrom}</p>
        <p><strong>Valid Till:</strong> {scorerData.validTill}</p>
      </div>
    </div>
  );
}

function Center({ text }) {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #1F1C2C, #928DAB)",
        color: "white",
        fontSize: 20,
        textAlign: "center",
        padding: 20,
      }}
    >
      {text}
    </div>
  );
}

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
    fontSize: 18,
  },
  link: {
    color: "#1E88E5",
    textDecoration: "underline",
  },
};