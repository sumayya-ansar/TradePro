"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { motion } from "framer-motion";
import { useDarkMode } from "@/context/DarkModeContext";



function generateRandomPrice(basePrice: number) {
  const change = (Math.random() - 0.5) * 50; // ±25 random
  return basePrice + change;
}

export default function PortfolioPage() {
  const { darkMode } = useDarkMode();
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  
  useEffect(() => {
    let unsubscribeDoc: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setPortfolio([]);
        setLoading(false);
        return;
      }

      setUserId(user.uid);
      const userRef = doc(db, "users", user.uid);

      unsubscribeDoc = onSnapshot(
        userRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (Array.isArray(data.portfolio)) {
            
              const enriched = data.portfolio.map((item: any) => ({
                ...item,
                currentPrice: item.price,
                profitLoss: 0,
              }));
              setPortfolio(enriched);
            } else {
              setPortfolio([]);
            }
          } else {
            setPortfolio([]);
          }
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.error("Firestore error:", err);
          setError("Failed to load portfolio.");
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);


  useEffect(() => {
    const interval = setInterval(() => {
      setPortfolio(prev =>
        prev.map(item => {
          
          const currentPrice = generateRandomPrice(item.price);
          const profitLoss = (currentPrice - item.price) * item.quantity; 
          return { ...item, currentPrice, profitLoss };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`p-4 ${darkMode?" bg-gray-900":"bg-white"} min-h-screen `}>
      <h2 className={`${darkMode?"text-white":"text-black"}text-2xl font-bold mb-4 text-center md:text-left`}>💼 My Portfolio</h2>

      {loading && <p>Loading your portfolio...</p>}
      {error && <p className="text-red-400">{error}</p>}
      {!loading && !error && portfolio.length === 0 && <p>No stocks in portfolio yet.</p>}

      {!loading && !error && portfolio.length > 0 && (
        <div className="flex flex-col space-y-4">
          
          <div className="hidden md:block overflow-x-auto overflow-y-hidden">
            <motion.table
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="w-full text-left border-collapse rounded-lg shadow-lg overflow-hidden bg-gray-800"
            >
              <thead className="bg-gray-700">
                <tr className="text-gray-300 uppercase text-sm">
                  <th className="p-3">Stock</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Buy Price</th>
                  <th className="p-3">Current Price</th>
                  <th className="p-3">Total Value</th>
                  <th className="p-3">Profit / Loss</th>
                </tr>
              </thead>
              <tbody className={`${darkMode?"bg-gray-800":"bg-gray-200"}`}>
                {portfolio.map((item, idx) => (
                  <tr key={idx} className={`${darkMode?"text-gray-200":"text-black"}`}>
                    <td className="p-3 font-semibold ">{item.symbol}</td>
                    <td className="p-3">{item.quantity}</td>
                    <td className="p-3">₹{item.price.toFixed(2)}</td>
                    <td className="p-3">₹{item.currentPrice.toFixed(2)}</td>
                    <td className="p-3">₹{(item.currentPrice * item.quantity).toFixed(2)}</td>
                    <td className={item.profitLoss >= 0 ? "text-green-400" : "text-red-400"}>
                      ₹{item.profitLoss.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </motion.table>
          </div>

        
          <div className="md:hidden flex flex-col gap-4">
            {portfolio.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={`${darkMode?"bg-gray-800 ":"bg-gray-200 border border-black"} p-4 rounded-lg shadow-md flex flex-col`}
              >
                <div className="flex justify-between mb-2 items-center">
                  <span className={`${darkMode?"text-gray-200":"text-black"}font-semibold text-lg`}>{item.symbol}</span>
                  <span className={item.profitLoss >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                    ₹{item.profitLoss.toFixed(2)}
                  </span>
                </div>
                <div className={`grid grid-cols-2 gap-2 text-sm ${darkMode?"text-gray-200":"text-black"}`}>
                  <div>
                    <span className="block">Quantity</span>
                    <span className={`${darkMode?"text-white":"text-black"}`}>{item.quantity}</span>
                  </div>
                  <div>
                    <span className="block">Buy Price</span>
                    <span className={`${darkMode?"text-white":"text-black"}`}>₹{item.price.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block">Current</span>
                    <span className={`${darkMode?"text-white":"text-black"}`}>₹{item.currentPrice.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block">Total Value</span>
                    <span className={`${darkMode?"text-white":"text-black"}`}>₹{(item.currentPrice * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
