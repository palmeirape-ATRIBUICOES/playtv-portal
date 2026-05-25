import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDlZo2NltKRMyPALXmcxowzQ-ORaTQpDx4",
  authDomain: "vivaplay-c2326.firebaseapp.com",
  projectId: "vivaplay-c2326",
  storageBucket: "vivaplay-c2326.firebasestorage.app",
  messagingSenderId: "306571975785",
  appId: "1:306571975785:web:f7cebc29a5ac3f38f9d6f8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
