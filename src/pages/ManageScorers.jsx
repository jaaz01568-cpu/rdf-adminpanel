import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
} from "firebase/firestore";
import { Timestamp } from "firebase/firestore";

export default function ManageScorers() {
  const [scorers, setScorers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState("");

  // ✅ Fetch Scorers
  const fetchScorers = async () => {
    setLoading(true);
    const querySnapshot = await getDocs(collection(db, "scorers"));
    const data = querySnapshot.docs.map((docSnap) => ({
      uid: docSnap.id,
      ...docSnap.data(),
    }));
    setScorers(data);
    setLoading(false);
    setLastSync(new Date().toLocaleTimeString());
  };

  useEffect(() => {
    fetchScorers();
  }, []);

  // ✅ Days Left Function
  const getRemainingDays = (validTill) => {
    if (!validTill) return 0;
    const expiry = new Date(validTill.seconds ? validTill.toDate() : validTill);
    const diff = Math.ceil(
      (expiry.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff;
  };

  // ✅ Extend Validity
  const extendDays = async (uid, currentValidTill, daysToAdd) => {
    try {
      const currentDate = currentValidTill.seconds
        ? currentValidTill.toDate()
        : new Date(currentValidTill);
      currentDate.setDate(currentDate.getDate() + daysToAdd);

      const updatedValidTill = Timestamp.fromDate(currentDate);
      await updateDoc(doc(db, "scorers", uid), { validTill: updatedValidTill });
      console.log("✅ Extended till:", currentDate.toLocaleString());
      fetchScorers();
    } catch (err) {
      console.error("❌ Extend Error:", err);
    }
  };

  // ✅ Delete Scorer → Move to History before delete
  const deleteScorer = async (uid, scorerData) => {
    if (!window.confirm(`Delete ${scorerData.name}'s access link?`)) return;

    try {
      // Add to "scorerHistory" collection
      await addDoc(collection(db, "scorerHistory"), {
        ...scorerData,
        deletedAt: Timestamp.now(),
      });

      // Then delete from main "scorers"
      await deleteDoc(doc(db, "scorers", uid));
      console.log("🗑️ Scorer deleted & moved to history.");
      fetchScorers();
    } catch (err) {
      console.error("❌ Delete Error:", err);
    }
  };

  // ✅ Separate lists
  const activeScorers = scorers.filter(
    (s) => getRemainingDays(s.validTill) > 0
  );
  const expiredScorers = scorers.filter(
    (s) => getRemainingDays(s.validTill) <= 0
  );

  // ✅ UI
  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 text-gray-800">
      <h2 className="text-3xl font-bold mb-6 text-purple-700 flex items-center">
        ⚡ Manage Live Scorers
      </h2>

      {/* 📊 Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        <div className="bg-white shadow-lg rounded-2xl p-4 border-l-4 border-blue-500 text-center">
          <p className="text-sm text-gray-500">Total Scorers</p>
          <p className="text-3xl font-bold text-blue-600">{scorers.length}</p>
        </div>
        <div className="bg-white shadow-lg rounded-2xl p-4 border-l-4 border-green-500 text-center">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-3xl font-bold text-green-600">
            {activeScorers.length}
          </p>
        </div>
        <div className="bg-white shadow-lg rounded-2xl p-4 border-l-4 border-red-500 text-center">
          <p className="text-sm text-gray-500">Expired</p>
          <p className="text-3xl font-bold text-red-600">
            {expiredScorers.length}
          </p>
        </div>
        <div className="bg-white shadow-lg rounded-2xl p-4 border-l-4 border-purple-500 text-center">
          <p className="text-sm text-gray-500">Last Updated</p>
          <p className="text-lg font-semibold text-purple-700">{lastSync}</p>
        </div>
      </div>

      {/* 🔥 Active Scorers */}
      <div className="bg-white shadow-xl rounded-2xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4 text-purple-700 flex items-center">
          🔥 Active Scorer Links
        </h3>

        {loading ? (
          <p className="text-gray-500">Loading scorers...</p>
        ) : activeScorers.length === 0 ? (
          <p className="text-gray-500 italic">No active scorers right now.</p>
        ) : (
          <ul className="space-y-5">
            {activeScorers.map((s) => (
              <li
                key={s.uid}
                className="p-4 border rounded-xl bg-gradient-to-r from-blue-50 to-purple-50 shadow-sm"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                  <p className="text-lg font-semibold text-gray-800">
                    {s.name}{" "}
                    <span className="text-sm text-gray-500">
                      ({s.sport || "Cricket"})
                    </span>
                  </p>
                  <a
                    href={s.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline font-medium"
                  >
                    🔗 Open Link
                  </a>
                </div>

                <p className="text-sm text-gray-600 mt-1">
                  Valid Till:{" "}
                  <span className="font-medium text-gray-900">
                    {new Date(
                      s.validTill.seconds
                        ? s.validTill.toDate()
                        : s.validTill
                    ).toLocaleString()}
                  </span>{" "}
                  | Days Left:{" "}
                  <span className="font-semibold text-green-700">
                    {getRemainingDays(s.validTill)}
                  </span>
                </p>

                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() =>
                      extendDays(s.uid, s.validTill, 2)
                    }
                    className="px-3 py-1 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                  >
                    + Extend 2 Days
                  </button>
                  <button
                    onClick={() => deleteScorer(s.uid, s)}
                    className="px-3 py-1 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ⛔ Expired Scorers */}
      <div className="bg-white shadow-xl rounded-2xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-red-600 flex items-center">
          ⛔ Expired Scorers
        </h3>

        {expiredScorers.length === 0 ? (
          <p className="text-gray-500 italic">No expired scorers yet.</p>
        ) : (
          <ul className="space-y-3">
            {expiredScorers.map((s) => (
              <li
                key={s.uid}
                className="p-4 border rounded-lg bg-gradient-to-r from-red-50 to-pink-50 shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <p className="text-gray-700 font-medium">{s.name}</p>
                  <button
                    onClick={() => deleteScorer(s.uid, s)}
                    className="text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  Expired On:{" "}
                  {new Date(
                    s.validTill.seconds ? s.validTill.toDate() : s.validTill
                  ).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}