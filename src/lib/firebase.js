// firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyA9FANEOcMyescHY694gAXED68PSc0z1u8",
  authDomain: "tradepronew.firebaseapp.com",
  projectId: "tradepronew",
  storageBucket: "tradepronew.appspot.com", 
  messagingSenderId: "152817490429",
  appId: "1:152817490429:web:6573c19c1f74d44b556194",
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});
