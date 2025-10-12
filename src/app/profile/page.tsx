"use client"

import React, { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useDarkMode } from "@/context/DarkModeContext";
import { motion } from "framer-motion";

export default function ProfileSettings() {
  const { darkMode } = useDarkMode();

  const [profile, setProfile] = useState({
    fullName: "",
    phone: "",
    address: "",
  });

  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setProfile(snap.data() as any);
      } else {
        setProfile({
          fullName: "",
          phone: "",
          address: "",
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProfile((p) => ({ ...p, [name]: value }));
  };

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, "users", user.uid);
    await setDoc(ref, profile, { merge: true });
    alert("Profile updated in Firestore ✅");
  };


  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
        }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}

        className={`w-full max-w-md rounded-2xl shadow-lg p-6 flex flex-col justify-between ${darkMode ? "bg-gray-800 border border-b-gray-100" : "bg-gray-100 border border-b-black"
          } min-h-[80vh]`}
      >
        <div>
          <h2 className={`${darkMode?"text-white":"text-black"}text-xl font-bold  mb-6`}>
            Profile Settings
          </h2>

          <div className="space-y-6"> 
            
            <div>
              <label className={`${darkMode?"text-white":"text-black"}block text-sm font-bold mb-3`}>
                Full Name
              </label>
              <input
                name="fullName"
                value={profile.fullName}
                onChange={handleChange}
                className="w-full rounded-md px-3 py-2 border text-black bg-gray-300 focus:outline-none"
              />
            </div>

          
            <div>
              <label className={`${darkMode?"text-white":"text-black"}block text-sm font-bold mb-3`}>
                Phone Number
              </label>
              <input
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                type="tel"
                className="w-full rounded-md px-3 py-2 border text-black bg-gray-300 focus:outline-none"
              />
            </div>

          
            <div>
              <label className={`${darkMode?" text-white":"text-black"}block text-sm font-bold mb-3`}>
                Address
              </label>
              <textarea
                name="address"
                value={profile.address}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-md px-3 py-6 text-black bg-gray-300 border focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>

        
        <div className="mt-8 flex items-center justify-end">
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-md bg-blue-600 cursor-pointer hover:bg-blue-800 text-white"
          >
            Save
          </button>
        </div>
      </motion.div>
    </div>
  );
}
