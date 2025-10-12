"use client";

import { useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase";

export default function TestFirestore() {
  useEffect(() => {
    const run = async () => {
      const user = auth.currentUser;
      if (!user) {
        console.log("⚠️ No logged in user");
        return;
      }

      console.log("Logged in UID:", user.uid);

      try {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          console.log(" Firestore data:", snap.data());
        } else {
          console.log(" No document found");
        }
      } catch (err) {
        console.error(" Firestore error:", err);
      }
    };

    run();
  }, []);

  return (
    <div className="p-6 text-white">
      <h1>Testing Firestore...</h1>
      <p>Check your browser console for results.</p>
    </div>
  );
}
