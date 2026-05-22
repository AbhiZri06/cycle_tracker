import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDQt2rq5DCrKAKsCjQ1wypkNZhuWokRdpc",
  authDomain: "cycle-tracker-7da14.firebaseapp.com",
  projectId: "cycle-tracker-7da14",
  storageBucket: "cycle-tracker-7da14.firebasestorage.app",
  messagingSenderId: "885497781423",
  appId: "1:885497781423:web:ddefeafc0f5cc58511c85a",
  measurementId: "G-J6H5QWHZ4Z"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

const loginScreen = document.getElementById('login-screen');
const mainDashboard = document.getElementById('main-dashboard');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const userNameSpan = document.getElementById('user-name');
const trackerForm = document.getElementById('tracker-form');
const historyList = document.getElementById('history-list');
const logDateInput = document.getElementById('log-date');

let currentUser = null;
let unsubscribeHistory = null; 

if (logDateInput) {
    logDateInput.value = new Date().toISOString().split('T')[0];
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        userNameSpan.textContent = user.displayName || "User";
        
        loginScreen.classList.add('hidden');
        mainDashboard.classList.remove('hidden');
        
        loadUserData(user.uid);
    } else {
        currentUser = null;
        if (unsubscribeHistory) unsubscribeHistory(); 
        
        mainDashboard.classList.add('hidden');
        loginScreen.classList.remove('hidden');
    }
});


btnLogin.addEventListener('click', () => {
    signInWithPopup(auth, provider).catch(error => console.error("Login failed:", error));
});

btnLogout.addEventListener('click', () => {
    signOut(auth).catch(error => console.error("Logout failed:", error));
});

trackerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const logData = {
        user_ID: currentUser.uid, 
        date: document.getElementById('log-date').value,
        flow: document.getElementById('flow-level').value,
        mucus: document.getElementById('mucus-quality').value,
        createdAt: new Date()
    };

    try {
        await addDoc(collection(db, "cycle_logs"), logData);
        alert("Data saved successfully!");
    } catch (error) {
        console.error("Error saving data:", error);
    }
});

// Global chart instance variable to handle chart resets
let analysisChart = null;

function loadUserData(userId) {
    const q = query(
        collection(db, "cycle_logs"),
        where("user_ID", "==", userId), 
        orderBy("date", "desc")
    );

    unsubscribeHistory = onSnapshot(q, (snapshot) => {
        historyList.innerHTML = '';
        const allLogs = [];
        
        if (snapshot.empty) {
            historyList.innerHTML = '<p>No records found. Start logging above!</p>';
            if (analysisChart) analysisChart.destroy();
            return;
        }

        snapshot.forEach((doc) => {
            const data = doc.data();
            allLogs.push(data); // Save data to an array for the chart
            
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <strong>${data.date}</strong> — 
                <span>Flow: ${data.flow}</span> | 
                <span>Mucus: ${data.mucus}</span>
            `;
            historyList.appendChild(item);
        });

        // Setup chart buttons and build default chart (7 entries)
        setupChartControls(allLogs);
    }, (error) => {
        console.error("Error loading user data:", error);
    });
}

// Helper function to filter items and render the canvas line chart
function setupChartControls(allLogs) {
    const btnWeek = document.getElementById('btn-week');
    const btnMonth = document.getElementById('btn-month');

    // Setup action listeners to slice array records locally 
    btnWeek.onclick = () => updateChartDisplay(allLogs.slice(0, 7));  // Top 7 recent logs
    btnMonth.onclick = () => updateChartDisplay(allLogs.slice(0, 30)); // Top 30 recent logs

    // Render 7 days by default out-of-the-box
    updateChartDisplay(allLogs.slice(0, 7));
}

function updateChartDisplay(filteredLogs) {
    const ctx = document.getElementById('analysisChart').getContext('2d');
    
    // Sort chronological (oldest date to newest date) for chart line display direction
    const sorted = [...filteredLogs].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const dates = sorted.map(log => log.date);
    const flowMapping = { 'Heavy': 3, 'Medium': 2, 'Light': 1, 'No Flow': 0 };
    const flowValues = sorted.map(log => flowMapping[log.flow] !== undefined ? flowMapping[log.flow] : 0);

    if (analysisChart) {
        analysisChart.destroy();
    }

    analysisChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Flow Level',
                data: flowValues,
                borderColor: '#ff96f6',
                backgroundColor: 'rgba(188, 0, 0, 0.1)',
                borderWidth: 2,
                tension: 0.2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: 0,
                    max: 3,
                    ticks: {
                        stepSize: 1,
                        callback: value => ['None', 'Light', 'Medium', 'Heavy'][value]
                    }
                }
            }
        }
    });
}