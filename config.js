// Firebase Configuration (Provided project credentials)
const firebaseConfig = {
    apiKey: "AIzaSyAdMAgDC4e9kfLX_CeLVJVYLuCKwMu7zzM",
    authDomain: "app2026-fd654.firebaseapp.com",
    databaseURL: "https://app2026-fd654-default-rtdb.firebaseio.com",
    projectId: "app2026-fd654",
    storageBucket: "app2026-fd654.appspot.com",
    messagingSenderId: "967226192632",
    appId: "1:967226192632:web:26f322bc7d9a46ca73410d",
    measurementId: "G-R44M8Z7MR2"
};

// Initialize Firebase (using namespaced SDK loaded by index.html)
const app = firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const storage = firebase.storage();
let analytics = null;
try { analytics = firebase.analytics(); } catch (e) { console.warn('Analytics not available', e); }

// Database References
const playersRef = database.ref('players');
const commentsRef = database.ref('comments');
const storiesRef = database.ref('stories');

console.log('Firebase initialized with provided config');
