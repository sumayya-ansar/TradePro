"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { ArrowUpRight, ArrowDownRight, Trash2, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useDarkMode } from "@/context/DarkModeContext";


const initialValues: Record<string, number> = {
  NIFTY50: 18256.85,
  BANKNIFTY: 50256.85,
  SENSEX: 30256.85,
};



function generateRandomValues(oldValue: number) {
  const change = (Math.random() - 0.5) * 50;
  const newValue = oldValue + change;
  const percent = (change / oldValue) * 100;
  return { newValue, change, percent };
}

export default function WatchlistPage() {
  const { darkMode } = useDarkMode();
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [showPortfolioForm, setShowPortfolioForm] = useState(false);
  const [selectedStock, setSelectedStock] = useState<any | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);




  const handleAddToPortfolio = async (symbol: string, quantity: number, price: number) => {
    if (!userId) return;
    const userRef = doc(db, "users", userId);

    try {
      await updateDoc(userRef, {
        portfolio: [
          ...(watchlist || []),
          { symbol, quantity, price, date: new Date().toISOString() },
        ],
      });
      console.log("Added to portfolio:", { symbol, quantity, price });

      alert(`${symbol} added to Portfolio ✅`);
    } catch (err) {
      console.error("Error adding to portfolio:", err);
    }
  };



  useEffect(() => {
    let unsubscribeDoc: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setWatchlist([]);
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
            if (Array.isArray(data.watchlist)) {
              const enriched = data.watchlist
                .filter((s: string) => initialValues[s] !== undefined)
                .map((symbol: string) => ({
                  symbol,
                  price: initialValues[symbol],
                  change: 0,
                  percent: 0,
                }));
              setWatchlist(enriched);
            } else {
              setWatchlist([]);
            }
          } else {
            setWatchlist([]);
          }
          setError(null);
          setLoading(false);
        },
        (err) => {
          console.error("Firestore error:", err);
          setError("Failed to load watchlist.");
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
      setWatchlist((prev) =>
        prev.map((stock) => {
          const { newValue, change, percent } = generateRandomValues(stock.price);
          return { ...stock, price: newValue, change, percent };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);


  const handleDelete = async (symbol: string) => {
    if (!userId) return;
    const userRef = doc(db, "users", userId);

    try {
      await updateDoc(userRef, {
        watchlist: watchlist.filter((s) => s.symbol !== symbol).map((s) => s.symbol),
      });
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>

      <div
        className={`p-4 md:p-6  ${darkMode ? "bg-gray-900 text-white" : "bg-white text-black"
          }`}
      >
        <h2
          className={`text-2xl font-bold mb-4 text-center md:text-left ${darkMode ? "text-white" : "text-black"
            }`}
        > My Watchlist</h2>

        {loading && <p>Loading your watchlist...</p>}
        {error && <p className="text-red-400">{error}</p>}
        {!loading && !error && watchlist.length === 0 && <p>No indices yet. Add from Chart Page.</p>}

        {!loading && !error && watchlist.length > 0 && (
          <div className="flex flex-col gap-4">

            <div className="hidden md:block overflow-x-hidden overflow-y-hidden">
              <motion.table
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.95 }}
                className={`w-full text-left border-collapse rounded-lg overflow-hidden shadow-lg ${darkMode ? "bg-gray-800 " : "bg-gray-200 border border-black"} `}>
                <thead className="bg-gray-700">
                  <tr className="text-gray-300 uppercase text-sm">
                    <th className="p-3">Index</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Change</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlist.map((s, idx) => (
                    <tr key={s.symbol || idx} className="border-b border-gray-700 ">

                      <td className={`p-3 font-semibold ${darkMode ? "text-gray-200" : "text-black"}`}>{s.symbol}</td>


                      <td className={`p-3 ${darkMode ? "text-white " : "text-black"} text-lg font-medium`}>
                        ₹{s.price.toFixed(2)}
                      </td>


                      <td className="p-3 text-white font-medium">
                        <div className="flex items-center space-x-1">
                          {s.change >= 0 ? (
                            <ArrowUpRight className="text-green-400" size={16} />
                          ) : (
                            <ArrowDownRight className="text-red-400" size={16} />
                          )}
                          <span className={s.change >= 0 ? "text-green-400" : "text-red-400"}>
                            {s.change.toFixed(2)} ({s.percent.toFixed(2)}%)
                          </span>
                        </div>
                      </td>


                      <td className="p-3">
                        <div className="flex space-x-3">

                          <button
                            onClick={() => {
                              setSelectedStock(s);
                              setShowPortfolioForm(true);
                            }}

                            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded-md text-sm font-medium transition"
                          >
                            <Plus size={14} />
                            <span>Add</span>
                          </button>


                          <button
                            onClick={() => handleDelete(s.symbol)}
                            className="flex items-center space-x-1 px-3 py-1 bg-red-600 hover:bg-red-500 rounded-md text-sm font-medium transition"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>

                  ))}
                </tbody>
              </motion.table>


            </div>


            <div className="md:hidden flex flex-col gap-4">
              {watchlist.map((s, idx) => (
                <motion.div
                  key={s.symbol || idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                  className={`${darkMode ? "bg-gray-800" : "bg-gray-200 border "}p-4 rounded-lg shadow-md flex flex-col`}
                >
                  <div className="flex justify-between mb-2 items-center">
                    <span className="font-semibold text-lg">{s.symbol}</span>
                    <span className={s.change >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                      ₹{s.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Change:</span>
                    <span className={s.change >= 0 ? "text-green-400" : "text-red-400"}>
                      {s.change >= 0 ? "↑" : "↓"} {s.change.toFixed(2)} ({s.percent.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <button
                      onClick={() => { setSelectedStock(s); setShowPortfolioForm(true); }}
                      className="flex-1 mr-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-md text-sm font-medium text-white"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => handleDelete(s.symbol)}
                      className="flex-1 ml-2 px-3 py-2 bg-red-600 hover:bg-red-500 rounded-md text-sm font-medium text-white"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}


        {showPortfolioForm && selectedStock && (
          <div
            className={`fixed inset-0 flex items-center justify-center bg-opacity-50 z-50 ${darkMode ? "bg-gray-900" : "bg-white"
              }`}
          >
            <div
              className={`p-6 rounded-lg shadow-lg 
                  w-11/12 max-w-md 
                  h-auto max-h-[90vh] overflow-y-auto
                  ${darkMode ? "bg-gray-800" : "bg-gray-200"}`}
            >
              <h3 className="text-xl font-semibold mb-4 text-center">
                Add {selectedStock.symbol} to Portfolio
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const qty = Number(formData.get("quantity"));
                  const price = selectedStock.price;

                  handleAddToPortfolio(selectedStock.symbol, qty, price);


                  setShowPortfolioForm(false);
                  setSelectedStock(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className={`block mb-1 ${darkMode ? "text-gray-300" : "text-black"}`}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    required
                    min="1"
                    className={`w-full px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-black"
                      }`}
                  />
                </div>

                <div>
                  <label className={`block mb-1 ${darkMode ? "text-gray-300" : "text-black"}`}>
                    Current Price
                  </label>
                  <input
                    type="number"
                    value={selectedStock?.price ?? ""}
                    readOnly
                    className={`w-full px-3 py-2 rounded-md ${darkMode ? "bg-gray-700 text-gray-400" : "bg-gray-50 text-black"
                      }`}
                  />
                </div>

                <div className="flex flex-col sm:flex-row justify-end sm:space-x-3 space-y-2 sm:space-y-0">
                  <button
                    type="button"
                    onClick={() => setShowPortfolioForm(false)}
                    className={`px-4 py-2 w-full sm:w-24 rounded-md ${darkMode ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-50 hover:bg-gray-300"
                      }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 w-full sm:w-24 bg-green-700 hover:bg-green-500 rounded-md text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}



      </div>
    </div>
  );
}
