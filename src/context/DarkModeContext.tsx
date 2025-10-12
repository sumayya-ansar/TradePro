
"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

type DMContext = {
  darkMode: boolean;
  setDarkMode: (val: boolean) => Promise<void>;
  loading: boolean;
};

const DarkModeContext = createContext<DMContext>({
  darkMode: true,
  setDarkMode: async () => {},
  loading: true,
});

export const DarkModeProvider = ({ children }: { children: React.ReactNode }) => {
  const [darkMode, setDarkModeState] = useState<boolean>(true); // default dark = true
  const [loading, setLoading] = useState<boolean>(true);

  // Apply/remove `dark` class on <html>
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  // On auth change, load saved pref (or fallback to localStorage / default true)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const ref = doc(db, "users", user.uid);
          const snap = await getDoc(ref);
          const prefs = snap.exists() ? snap.data().preferences || {} : {};
          if (typeof prefs.darkMode === "boolean") {
            setDarkModeState(prefs.darkMode);
          } else {
            setDarkModeState(true); // default dark
          }
        } else {
          // not logged in → localStorage fallback or default dark
          const local = typeof window !== "undefined" ? localStorage.getItem("darkMode") : null;
          if (local !== null) setDarkModeState(local === "true");
          else setDarkModeState(true);
        }
      } catch (err) {
        console.error("Failed to load darkMode pref:", err);
        setDarkModeState(true);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // setDarkMode: update state + localStorage + Firestore (if logged in)
  const setDarkMode = async (val: boolean) => {
    setDarkModeState(val);
    try {
      localStorage.setItem("darkMode", val ? "true" : "false");
    } catch (e) {}
    const user = auth.currentUser;
    if (user) {
      try {
        const ref = doc(db, "users", user.uid);
        await setDoc(ref, { preferences: { darkMode: val } }, { merge: true });
      } catch (err) {
        console.error("Failed to save darkMode:", err);
      }
    }
  };

  return (
    <DarkModeContext.Provider value={{ darkMode, setDarkMode, loading }}>
      {children}
    </DarkModeContext.Provider>
  );
};

export const useDarkMode = () => useContext(DarkModeContext);
