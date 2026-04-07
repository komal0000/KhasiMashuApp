# 🐐 KhasiKoMashuApp — खसीको मासु पसल व्यवस्थापन

A **Progressive Web App (PWA)** for managing a goat meat (खसीको मासु) shop.
Works **offline** and syncs with **Firebase Firestore** when online.
Bilingual UI: Nepali (Devanagari) + English labels.

---

## Features

- 📅 **Nepali (BS) Calendar** — Bikram Sambat date picker, defaults to today
- 📝 **Daily Entry Form** — Add multiple entries per day (name, kg, paid, due)
- 📋 **Entries Table** — View, edit, delete; pay button for partial payments
- 🔴 **Due Highlighting** — Red rows for unpaid, green for fully paid + delivered
- 📊 **Summary / Report** — Bar chart, collection progress, top customers
- ⚙️ **Settings** — Set price per kg, synced to all staff devices
- 🔁 **Offline Support** — IndexedDB persistence, syncs when online
- 📱 **Installable PWA** — Add to home screen on Android/iOS

---

## Setup

### 1. Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Firestore Database** (start in production mode)
4. Add a **Web App** and copy the config

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your Firebase credentials:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Firestore Security Rules (Recommended)

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // For shared staff app — no auth
    }
  }
}
```

### 4. Install and Run

```bash
npm install
npm run dev          # Development
npm run build        # Production build
npm run preview      # Preview production build
```

---

## Data Model (Firestore)

```
settings/
  config: { pricePerKg: number }

entries/
  {entryId}: {
    date_ad: string,        // YYYY-MM-DD (Gregorian)
    date_bs: string,        // YYYY-MM-DD (Bikram Sambat)
    customerName: string,
    quantityKg: number,
    totalAmount: number,    // quantityKg × pricePerKg
    paidAmount: number,
    dueAmount: number,      // totalAmount - paidAmount
    isDelivered: boolean,
    payments: [{ amount, timestamp }],
    createdAt: Timestamp,
    updatedAt: Timestamp
  }
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite |
| Database | Firebase Firestore |
| Offline | IndexedDB Persistence |
| Charts | Recharts |
| Notifications | react-hot-toast |
| Calendar | Custom BS/AD conversion |
| PWA | vite-plugin-pwa + Workbox |
| Styling | Pure CSS (mobile-first) |

---

## Nepali Date Conversion

The app uses custom Bikram Sambat ↔ Gregorian conversion logic (no external library dependency).
Reference epoch: **2000-01-01 BS = 1943-04-14 AD**
Supports BS years 2000–2090.
