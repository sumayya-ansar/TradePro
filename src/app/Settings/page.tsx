// app/settings/page.tsx
"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Sun, Moon, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import { useDarkMode } from "@/context/DarkModeContext";

export default function SettingsPage() {
  const user = auth.currentUser;
  const { darkMode, setDarkMode } = useDarkMode();
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [defaultTab, setDefaultTab] = useState("watchlist");
  useEffect(() => {
    if (darkMode === null) setDarkMode(true);
  }, [darkMode, setDarkMode]);

  
  useEffect(() => {
    if (!user) return;

    const fetchPrefs = async () => {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const prefs = data.preferences || {};
        if (prefs.darkMode !== undefined) setDarkMode(prefs.darkMode);
        setEmailAlerts(prefs.emailAlerts ?? true);
        setDefaultTab(prefs.defaultTab ?? "watchlist");
      }
    };

    fetchPrefs();
  }, [user, setDarkMode]);

  const savePreferences = async () => {
    if (!user) return alert("Please login to save preferences");

    const ref = doc(db, "users", user.uid);
    await setDoc(
      ref,
      {
        preferences: {
          darkMode,
          emailAlerts,
          defaultTab,
        },
      },
      { merge: true }
    );

    alert("Preferences saved!");
  };

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
      <div className={`max-w-2xl mx-auto p-6 space-y-8 ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
        <motion.h1
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-blue-500 mt-10"
        >
          Settings
        </motion.h1>

        <section className={`shadow rounded-xl p-12 space-y-4 ${darkMode ? "bg-gray-800" : "bg-gray-100"}`}>
          <h2 className="text-2xl font-semibold">Preferences</h2>

          
          <div className="flex items-center justify-between mt-8">
            <span className="flex items-center gap-2">
              {darkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              Dark Mode
            </span>
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => setDarkMode(!darkMode)}
              className="accent-blue-500"
            />
          </div>

          
          <div className="flex items-center justify-between mt-8">
            <span>Email Alerts</span>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={() => setEmailAlerts(!emailAlerts)}
              className="accent-blue-500"
            />
          </div>

          
          <div className="flex items-center justify-between mt-10">
            <span className="flex items-center gap-2">
              <LayoutGrid className="h-5 w-5" />
              Default Dashboard Tab
            </span>
            <select
              value={defaultTab}
              onChange={(e) => setDefaultTab(e.target.value)}
              className={`border rounded px-2 py-1 text-sm ${darkMode ? "bg-gray-700 text-white border-gray-600" : "bg-white text-gray-900 border-gray-300"}`}
            >
              <option value="watchlist">Watchlist</option>
              <option value="portfolio">Portfolio</option>
            </select>
          </div>
        </section>

        <button
          onClick={savePreferences}
          className={`px-4 py-2 rounded-lg hover:bg-blue-700 ${darkMode ? "bg-blue-600 text-white" : "bg-blue-500 text-white"}`}
        >
          Save Preferences
        </button>
      </div>
    </div>
  );
}



