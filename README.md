# 🌸 Cycle & Symptom Tracker

A secure, responsive, and privacy-focused progressive web application built to monitor cycle trends and track daily biological symptoms in real time. 

🚀 **[Live Demo](https://stellular-babka-ef00cb.netlify.app/)**

---

## Features

- **Google Authentication:** Secure user sign-in flow isolated completely via Firebase Auth.
- **Real-Time Synchronized Ledger:** Powered by Cloud Firestore snapshots for instant, seamless user updates.
- **Dynamic Analytics Dashboard:** Interactive canvas rendering displaying 7-day and 30-day timeline trend graphs via Chart.js.
- **Glassmorphic UI Design:** A beautiful, modern responsive frontend layout utilizing native CSS backdrop filters.

---

## Tech Stack

- **Frontend:** HTML5, Semantic CSS3, JavaScript (ES6 Modules)
- **Database & Authentication:** Google Firebase (Auth, Firestore)
- **Data Visualization:** Chart.js (via CDN)
- **Hosting Engine:** Netlify Continuous Deployment

---

## 📸 Screenshots

<div align="center">
  <img src="pictures/dashboard 2.png" alt="Dashboard Preview" width="600"/>
</div>

---

## ⚙️ Local Development Setup

To replicate this environment locally, clone the repository and inject your own Firebase configuration keys inside `app.js`:

1. Clone the repository:
   ```bash
   git clone https://github.com/AbhiZri06/cycle_tracker.git