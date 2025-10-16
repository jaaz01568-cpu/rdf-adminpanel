import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

export default function MatchDashboard() {
  const [summary, setSummary] = useState({
    totalScorers: 0,
    totalTournaments: 0,
    totalMatches: 0,
    totalPlayers: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      const scorersSnap = await getDocs(collection(db, "scorers"));
      const tournamentsSnap = await getDocs(collection(db, "tournaments"));
      const matchesSnap = await getDocs(collection(db, "matches"));
      const playersSnap = await getDocs(collection(db, "players"));

      setSummary({
        totalScorers: scorersSnap.size,
        totalTournaments: tournamentsSnap.size,
        totalMatches: matchesSnap.size,
        totalPlayers: playersSnap.size,
      });
    };
    fetchData();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>📊 Match Dashboard</h2>
      <p>Overview of tournaments, matches, and players across all sports.</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginTop: "30px",
        }}
      >
        <DashboardCard title="Total Scorers" value={summary.totalScorers} />
        <DashboardCard title="Total Tournaments" value={summary.totalTournaments} />
        <DashboardCard title="Total Matches" value={summary.totalMatches} />
        <DashboardCard title="Total Players" value={summary.totalPlayers} />
      </div>
    </div>
  );
}

function DashboardCard({ title, value }) {
  return (
    <div
      style={{
        background: "#512DA8",
        color: "white",
        borderRadius: 12,
        padding: 25,
        textAlign: "center",
        boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
      }}
    >
      <h3 style={{ marginBottom: 8 }}>{title}</h3>
      <h1 style={{ margin: 0 }}>{value}</h1>
    </div>
  );
}