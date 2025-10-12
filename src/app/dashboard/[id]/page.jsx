"use client";

import React, { use, useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import FirestoreTest from "@/components/FirestoreTest";
import { useDarkMode } from "@/context/DarkModeContext";




import {
  Zap,
  X,
  Globe,
  BookOpen,
  Search,
  Bell,
  ShoppingCart,
  User,
  ArrowDownRight,
  ArrowUpRight,
  PlusCircle,
  Eye,
  Clock,
  DollarSign,
  BarChart2,
  Link,
  Menu,
  LineChart,
  LogOut,
  Settings,
  IdCard
} from "lucide-react";
import { Chart } from "react-google-charts";
import page from "../page";
import { doc, setDoc, updateDoc, arrayUnion } from "firebase/firestore";

const handleAddToWatchlist = async (stockSymbol) => {
  const user = auth.currentUser;
  if (!user) {
    alert("Please log in first!");
    return;
  }

  const userRef = doc(db, "users", user.uid);

  try {
    await setDoc(userRef, { watchlist: [] }, { merge: true });
    await updateDoc(userRef, { watchlist: arrayUnion(stockSymbol) });

    console.log("✅ Added to Firestore:", stockSymbol);
    alert(`${stockSymbol} added to Watchlist ✅`);
  } catch (err) {
    console.error("❌ Firestore error:", err);
  }
};


const handleAddToPortfolio = async (symbol, quantity, price) => {


  const user = auth.currentUser;
  if (!user) {
    alert("Please log in first!");
    return;
  }

  const userRef = doc(db, "users", user.uid);

  try {
    await updateDoc(userRef, {
      portfolio: arrayUnion({
        symbol,
        quantity,
        price,
        date: new Date().toISOString(),
      }),
    });
    console.log("✅ Added to portfolio:", { symbol, quantity, price });
    alert(`${symbol} added to Portfolio ✅`);
  } catch (err) {
    console.error("Error adding to portfolio:", err);
    alert("Failed to add stock to portfolio. Check console.");
  }
}






const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};


const Header = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notification, setNotification] = useState(3);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const menuItems = [
          { name: "Profile", Icon: IdCard, path: "/profile" },
          { name: "Settings", Icon: Settings, path: "/Settings" },
      ];
  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <motion.header
      {...fadeInUp}
      className="flex justify-between items-center p-4 bg-gray-900 text-white sticky top-0 z-10"
    >
      <div className="flex items-center space-x-8">
        <motion.span
          onClick={() => router.push("/")}
          className="text-2xl font-bold text-blue-500"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          TradePro
        </motion.span>
        <nav className="hidden md:block">
          <ul className="flex space-x-4">
            <li>
              <a
                href="/"
                className="text-blue-500 hover:text-blue-400 transition-colors font-semibold flex items-center"
              >
                <Zap className="mr-1" size={16} /> Explore
              </a>
            </li>
            <li>
              <a
                href="/"
                className="text-blue-500 hover:text-blue-400 transition-colors font-semibold flex items-center"
              >
                <Globe className="mr-1" size={16} /> Investments
              </a>
            </li>
            <li>
              <a
                href="/"
                className="text-blue-500 hover:text-blue-400 transition-colors font-semibold flex items-center"
              >
                <BookOpen className="mr-1" size={16} /> Learn
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="flex items-center space-x-4">
        <div className="relative ">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="What are you looking for today?"
            className="pl-10 pr-4 py-2 bg-gray-800 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <motion.div whileHover={{ scale: 1.05 }} className="relative cursor-pointer">
          <Bell className="text-gray-300 hover:text-blue-500 transition-colors" />
          {notification > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute -top-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
            >
              {notification}
            </motion.span>
          )}
        </motion.div>
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          <ShoppingCart className="text-gray-300 hover:text-blue-500 cursor-pointer transition-colors" />
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="relative"
        >
          <User
            className="text-gray-300 hover:text-blue-500 transition-colors cursor-pointer"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
          />

          {isDropdownOpen && (
            <motion.div
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}

              className="absolute right-0 mt-2 h-72 w-80 bg-gray-800 rounded-lg hover:bg-blue-500 shadow-md z-50 overflow-y-auto">
              <ul className=" space-y-3">
                {menuItems.map((item, index) => (
                  <motion.li key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    <button
                      onClick={() => router.push(item.path)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-blue-900 hover:font-bold transition-colors cursor-pointer rounded-lg"
                    >
                      <item.Icon className="h-5 w-5 shrink-0" />
                      <span>{item.name}</span>
                    </button>
                  </motion.li>

                ))}
                <motion.li
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 font-semibold text-gray-300 hover:text-blue-900 hover:font-bold transition-colors cursor-pointer rounded-lg"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </button>
                </motion.li>
              </ul>


            </motion.div>


          )}


        </motion.div>
        <motion.div
          className="md:hidden"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <Menu className="text-gray-300 hover:text-blue-500 cursor-pointer transition-colors" />
        </motion.div>
      </div>
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "tween" }}
            className="fixed top-0 right-0 h-full w-64 bg-gray-800 p-4 z-50"
          >
            <motion.button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-4 right-4"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X />
            </motion.button>
            <nav className="mt-8">
              <ul className="space-y-4">
                <li>
                  <a
                    href="#"
                    className="text-blue-500 font-semibold flex items-center"
                  >
                    <Zap className="mr-2" size={16} />
                    Explore
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-300 hover:text-blue-500 transition-colors flex items-center"
                  >
                    <Globe className="mr-2" size={16} />
                    Investments
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-300 hover:text-blue-500 transition-colors flex items-center"
                  >
                    <BookOpen className="mr-1" size={16} /> Learn
                  </a>
                </li>

              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

const Breadcrumb = ({ stock }) => (
  <motion.div
    {...fadeInUp}
    className="flex items-center space-x-2 text-sm text-gray-400 my-4"
  >
    <a href="/" className="hover:text-blue-500">
      Home
    </a>
    <span>/</span>
    <a href="/dashboard" className="hover:text-blue-500">
      Stocks
    </a>
    <span>/</span>
    <span className="text-blue-500">{stock}</span>
  </motion.div>
);


const generateRandomData = (currentValue, points) => {
  const data = [["Time", "Low", "Open", "Close", "High"]];

  for (let i = 0; i < points; i++) {
    const time = new Date(Date.now() - i * 5000).toLocaleTimeString();
    const open = currentValue + Math.random() * 10 - 5;
    const close = open + Math.random() * 10 - 5;
    const low = Math.min(open, close) - Math.random() * 5;
    const high = Math.max(open, close) + Math.random() * 5;
    data.push([time, low, open, close, high]);
  }

  return data;
};

const StockChart = ({ stock,darkMode }) => {
  const [timeRange, setTimeRange] = useState("5M");
  const [data, setData] = useState(generateRandomData(425371, 5));
  const [currentValue, setCurrentValue] = useState(425371);
  const [change, setChange] = useState({ value: 0, percentage: 0 });
  const [userId, setUserId] = useState(null);
  const [showPortfolioForm, setShowPortfolioForm] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);


  const getDataPoints = (range) => {
    switch (range) {
      case "5M": return 5;
      case "10M": return 10;
      case "15M": return 15;
      case "30M": return 30;
      case "1H": return 60;
      default: return 5;
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newData = generateRandomData(currentValue, getDataPoints(timeRange));
      setData((prevData) => {
        const updated = [...prevData, ...newData.slice(1)];
        return [updated[0], ...updated.slice(-getDataPoints(timeRange))];
      });

      const latestValue = newData[newData.length - 1][3];
      setCurrentValue(latestValue);

      const initialValue = data.length > 1 ? data[1][2] : currentValue;
      const changeValue = latestValue - initialValue;
      const changePercentage = (changeValue / initialValue) * 100;
      setChange({ value: changeValue, percentage: changePercentage });
    }, 5000);

    return () => clearInterval(interval);
  }, [timeRange, currentValue, data]);

  const options = useMemo(
    () => ({
      backgroundColor: "transparent",
      chartArea: { width: "90%", height: "80%" },
      hAxis: {
        textStyle: { color: "#9CA3AF" },
        baselineColor: "#4B5563",
        gridlines: { color: "transparent" },
        format: "HH:mm",
      },
      vAxis: {
        textStyle: { color: "#9CA3AF" },
        baselineColor: "#4B5563",
        gridlines: { color: "#4B5563" },
      },
      legend: { position: "none" },
      candlestick: {
        fallingColor: { strokeWidth: 0, fill: "#EF4444" },
        risingColor: { strokeWidth: 0, fill: "#10B981" },
      },
    }),
    []
  );

  return (
    <motion.div {...fadeInUp} className={`${darkMode?"bg-gray-800":"bg-gray-200"} p-6 rounded-lg shadow-lg my-6`}>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
        <div>
          <h2 className={`text-2xl font-bold ${darkMode?"text-white":"text-black"} `}>{stock}</h2>
          <div className="flex items-center space-x-2">
            <span className={`text-3xl font-bold ${darkMode?"text-white":"text-gray-600"}`} >{currentValue.toFixed(2)}</span>
            <motion.span
              className={`flex items-center ${change.value >= 0 ? "text-green-500" : "text-red-500"
                }`}
              key={change.value}
            >
              {change.value >= 0 ? (
                <ArrowUpRight size={16} />
              ) : (
                <ArrowDownRight size={16} />
              )}
              {change.value.toFixed(2)} ({change.percentage.toFixed(2)}%)
            </motion.span>
          </div>
        </div>

        <div className="flex space-x-2 mt-4 md:mt-0">

          <motion.button
            onClick={() => handleAddToWatchlist((stock))}
            className="bg-blue-500 text-white flex items-center px-4 py-2 rounded hover:bg-blue-600" whileHover={{ scale: 1.1 }}>
            <Eye

              className=" inline-block mr-2" size={16} /> Watchlist
          </motion.button>
          <motion.button
            onClick={() => {
              setSelectedStock({
                symbol: stock,
                price: currentValue,
              });
              setShowPortfolioForm(true);
            }}

            className="bg-blue-500 text-white flex items-center px-4 py-2 rounded hover:bg-blue-600" whileHover={{ scale: 1.1 }}>
            <LineChart className=" inline-block mr-2" size={16} /> portfolio
          </motion.button>
        </div>
      </div>
      <Chart
        chartType="CandlestickChart"
        width="100%"
        height="400px"
        data={data}
        options={options}
      />


      <div className="flex  justify-between mt-4">
        {["5M", "10M", "15M", "30M", "1H"].map((range) => (
          <motion.button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`text-sm flex items-center ${timeRange === range
              ? "text-blue-500" : "text-gray-300"}
                hover:text-blue-500 transition-colo`}
          >
            {""}
            <Clock className="mr-1" size={14} /> {range}
          </motion.button>
        ))}
      </div>
      {showPortfolioForm && selectedStock && (
        <div className={`fixed inset-0 flex items-center justify-center ${darkMode?"bg-gray-900":"bg-white" } bg-opacity-50 z-50`}>
          <div className={`${darkMode?"bg-gray-800":"bg-gray-200"} p-6 rounded-lg shadow-lg w-1/2 h-1/2`}>
            <h3 className="text-xl font-semibold mb-4">
              Add {selectedStock.symbol} to Portfolio
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const qty = Number(formData.get("quantity"));
                const price = selectedStock.price;
                // 👉 Call portfolio handler here
                handleAddToPortfolio(selectedStock.symbol, qty, price);

                setShowPortfolioForm(false);
                setSelectedStock(null);
              }}
              className="space-y-4"
            >
              {/* Quantity */}
              <div>
                <label className={`block ${darkMode?" text-gray-300":"text-black"} mb-1`}>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  required
                  min="1"
                  className={`w-full px-3 py-2 rounded-md ${darkMode?"bg-gray-700  text-white":"bg-gray-50 text-black"}  focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              {/* Buy Price */}
              <div className="mb-4">
                <label className={`block ${darkMode?"text-gray-300":"text-black"}  mb-1`}>Current Price</label>
                <input
                  type="number"
                  value={selectedStock?.price ?? ""}
                  readOnly
                  className={`w-full px-3 py-2 ${darkMode?"bg-gray-700  text-gray-400":"bg-gray-50 text-black"}  rounded-md`}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowPortfolioForm(false)}
                  className={`px-4 py-2 w-20 ${darkMode?"bg-gray-700":"bg-gray-50"}  hover:bg-gray-500 rounded-md`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-700 w-20 hover:bg-green-500 rounded-md"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
const OptionsTable = ({ stock,darkMode }) => {
  const [options, setOptions] = useState([
    {
      strike: 25400,
      callPrice: 115.15,
      callChange: 17.0,
      putPrice: 97.55,
      putChange: -15.55,
    },
    {
      strike: 25300,
      callPrice: 95.4,
      callChange: -10.9,
      putPrice: 96.65,
      putChange: 28.85,
    },
    {
      strike: 25200,
      callPrice: 78.5,
      callChange: 32.78,
      putPrice: 73.65,
      putChange: -12.25,
    },
    {
      strike: 25100,
      callPrice: 29.7,
      callChange: -10.14,
      putPrice: 28.3,
      putChange: 20.74,
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setOptions((prevOptions) =>
        prevOptions.map((option) => ({
          ...option,
          callPrice: option.callPrice + (Math.random() - 0.5) * 5,
          callChange: (Math.random() - 0.5) * 10,
          putPrice: option.putPrice + (Math.random() - 0.5) * 5,
          putChange: (Math.random() - 0.5) * 10,
        }))
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      {...fadeInUp}
      className={`${darkMode?"bg-gray-800":"bg-gray-200"} p-6 rounded-lg shadow-lg my-6 overflow-x-auto`}
    >
      <h3 className={`${darkMode? "text-white":"text-black"}text-xl font-bold mb-4 flex items-center`}>
        <DollarSign size={24} className="mr-2" />
        Top {stock} Options
      </h3>
      <table className="w-full text-left">
        <thead>
          <tr className={`${darkMode?"text-gray-400":"text-gray-900"} border-b border-gray-700`}>
            <th className="py-2">Strike</th>
            <th className="py-2">Call</th>
            <th className="py-2">Put</th>
          </tr>
        </thead>
        <tbody>
          {options.map((option, index) => (
            <motion.tr
              key={index}
              className="border-b border-gray-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <td className={`py-2 ${darkMode?"text-white":"text-gray-700"}`}>{option.strike}</td>
              <td className="py-2">
                <div className={`${darkMode?"text-white":"text-black"}`}>{option.callPrice.toFixed(2)}</div>
                <motion.div
                  className={
                    option.callChange >= 0 ? "text-green-500" : "text-red-500"
                  }
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={option.callChange}
                >
                  {option.callChange > 0 ? (
                    <ArrowUpRight size={14} className="inline mr-1" />
                  ) : (
                    <ArrowDownRight size={14} className="inline mr-1" />
                  )}
                  {option.callChange.toFixed(2)}%
                </motion.div>
              </td>
              <td className="py-2">
                <div className={`${darkMode?"text-white":"text-black"}`}>{option.putPrice.toFixed(2)}</div>
                <motion.div
                  className={
                    option.putChange >= 0 ? "text-green-500" : "text-red-500"
                  }
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={option.putChange}
                >
                  {option.putChange > 0 ? (
                    <ArrowUpRight size={14} className="inline mr-1" />
                  ) : (
                    <ArrowDownRight size={14} className="inline mr-1" />
                  )}
                  {option.putChange.toFixed(2)}%
                </motion.div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
};
const OpenInterest = ({darkMode}) => {
  const [oiData, setOiData] = useState({
    totalPutOI: 3513795,
    putCallRatio: 0.99,
    totalCallOI: 3555969,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setOiData((prevData) => ({
        totalPutOI:
          prevData.totalPutOI + Math.floor((Math.random() - 0.5) * 10000),
        putCallRatio: prevData.putCallRatio + (Math.random() - 0.5) * 0.02,
        totalCallOI:
          prevData.totalCallOI + Math.floor((Math.random() - 0.5) * 10000),
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      {...fadeInUp}
      className={`${darkMode?"bg-gray-800":"bg-gray-200"} p-6 rounded-lg shadow-lg py-6`}
    >
      <h3 className={`text-xl font-bold ${darkMode?" text-white":"text-black"} mb-4 flex items-center`}>
        <BarChart2 size={24} className="mr-2" />
        Open Interest (OI)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className={`${darkMode?"text-gray-400":"text-gray-800"}`}>Total Put OI</div>
          <div className={`${darkMode?"text-white":"text-blue-600" } text-xl font-bold`}>
            {oiData.totalPutOI.toLocaleString()}
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className={`${darkMode?"text-gray-400":"text-gray-800"}`}>Put/Call ratio</div>
          <div className={`${darkMode?"text-white":"text-blue-600" } text-xl font-bold`}>
            {oiData.putCallRatio.toFixed(2)}
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className={`${darkMode?"text-gray-400":"text-gray-800"}`}>Total Call OI</div>
          <div className={`${darkMode?"text-white":"text-blue-600" } text-xl font-bold`}>
            {oiData.totalCallOI.toLocaleString()}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};



export default function GrowwNIFTY50Page() {
  const { darkMode } = useDarkMode();

  const [loading, setLoading] = useState(true);
  const params = useParams();
  const stockId = params?.id || "Unknown";

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center 
      ${darkMode ? "bg-gray-900 text-gray-300" : "bg-white text-gray-900"}`}
      >
        <motion.div
          className={`${darkMode ? "bg-gray-900 text-gray-300" : "bg-white text-gray-900"} p-6 rounded-lg shadow-lg`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            repeatType: "reverse",
          }}
        >
          <div className="h-40 w-40 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-2xl font-bold">Loading...</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    

    <ProtectedRoute>
      
      <div className={`min-h-screen ${darkMode ? "bg-gray-900 text-gray-300" : "bg-white text-gray-900"}`}>


        <Header />
        <main className="container mx-auto px-4">
          <Breadcrumb stock={stockId} />
          <StockChart stock={stockId} darkMode={darkMode}/>
          <OptionsTable stock={stockId} darkMode={darkMode}/>
          <OpenInterest darkMode={darkMode}/>

        </main>
      </div>
    </ProtectedRoute>
  );
}
