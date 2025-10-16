import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import ScorerLayout from "./layouts/ScorerLayout";
import CricketDashboard from "./sports/CricketDashboard";
import CricketMatches from "./sports/CricketMatches";
import CricketLive from "./sports/CricketLive";
import CricketTeams from "./sports/CricketTeams";
import CricketPoints from "./sports/CricketPoints";

export default function ScorerApp() {
  const { pathname, search } = useLocation();
  const sport = pathname.split("/")[1] || "cricket";
  const [uid, setUid] = useState(null);
  const [ready, setReady] = useState(false);

  // ✅ Load UID from URL or sessionStorage
  useEffect(() => {
    const query = new URLSearchParams(search);
    const uidFromUrl = query.get("uid");
    const uidFromSession = sessionStorage.getItem("scorerUID");

    if (uidFromUrl) {
      sessionStorage.setItem("scorerUID", uidFromUrl);
      setUid(uidFromUrl);
      console.log("💾 UID fetched from URL:", uidFromUrl);
    } else if (uidFromSession) {
      setUid(uidFromSession);
      console.log("♻️ UID fetched from sessionStorage:", uidFromSession);
    } else {
      console.error("❌ UID not found!");
    }

    // ✅ Delay render until UID logic complete
    setTimeout(() => setReady(true), 300);
  }, [search]);

  if (!ready) {
    return (
      <div style={{ textAlign: "center", padding: 40, color: "gray" }}>
        ⏳ Initializing scorer panel...
      </div>
    );
  }

  if (!uid) {
    return (
      <div style={{ textAlign: "center", padding: 40, color: "red" }}>
        ❌ Invalid or expired access link!
        <br />
        Contact RDF Admin to renew your scorer access.
      </div>
    );
  }

  return (
    <ScorerLayout sport={sport} uid={uid}>
      <Routes>
        {/* 🏠 Dashboard */}
        <Route index element={<CricketDashboard uid={uid} />} />

        {/* 📅 My Matches */}
        <Route path="matches" element={<CricketMatches uid={uid} />} />

        {/* 🔴 Live Score */}
        <Route path="live" element={<CricketLive uid={uid} />} />

        {/* 👥 Playing 11 */}
        <Route path="teams" element={<CricketTeams uid={uid} />} />

        {/* 📊 Points Table */}
        <Route path="points" element={<CricketPoints uid={uid} />} />

        {/* Redirect any unknown path */}
        <Route path="*" element={<Navigate to={`/${sport}?uid=${uid}`} />} />
      </Routes>
    </ScorerLayout>
  );
}