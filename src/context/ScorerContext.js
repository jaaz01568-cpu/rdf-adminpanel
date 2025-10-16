import { createContext, useContext, useEffect, useState } from "react";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

const ScorerContext = createContext();

export const ScorerProvider = ({ children }) => {
  const [uid, setUid] = useState(null);
  const [accessValid, setAccessValid] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const uidFromUrl = params.get("uid");
    const uidFromStorage = localStorage.getItem("scorerUID");

    const finalUid = uidFromUrl || uidFromStorage;

    if (finalUid) {
      localStorage.setItem("scorerUID", finalUid);
      setUid(finalUid);
      verifyAccess(finalUid);
    } else {
      setIsReady(true);
      setAccessValid(false);
    }
  }, []);

  const verifyAccess = async (uid) => {
    try {
      const snap = await getDoc(doc(db, "scorers", uid));
      if (snap.exists()) {
        const data = snap.data();
        const validTill = new Date(data.validTill);
        const now = new Date();
        setAccessValid(validTill > now);
      } else {
        setAccessValid(false);
      }
    } catch {
      setAccessValid(false);
    } finally {
      setIsReady(true);
    }
  };

  return (
    <ScorerContext.Provider value={{ uid, accessValid, isReady }}>
      {children}
    </ScorerContext.Provider>
  );
};

export const useScorer = () => useContext(ScorerContext);