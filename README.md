# IT Responsibility Form — Digital Equipment Sign-Off System

A mobile app built with **React Native + Expo** to digitize the entire process of IT equipment responsibility forms ("responsivas"). Designed for IT professionals who need to track equipment assignments, collect digital signatures, and generate PDF records — all from a phone.

---

## Screenshots

> Scan the QR with **Expo Go** to run the app on your device (see [Getting Started](#getting-started)).

---

## Features

- **Multi-step form** — guided 4-step flow: employee info → equipment details → photo → signature
- **Digital signature** — employee signs on screen with their finger
- **QR / barcode scanner** — scan asset tags to auto-fill equipment fields
- **Equipment photo** — attach a photo of the device's physical condition at the time of handoff
- **PDF export** — generate and share a professionally formatted PDF of the signed responsibility form
- **Equipment lifecycle** — mark equipment as returned/decommissioned with a reason
- **Search & filter** — search by name, serial number, inventory tag, or QR code; filter by status (Active / Decommissioned)
- **Statistics dashboard** — visual breakdown of equipment by type, condition, and department
- **Firebase backend** — Firestore for data, Firebase Storage for photos/signatures/PDFs, Firebase Auth for login
- **Demo mode** — run the full app with sample data, no Firebase setup required

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 56 |
| Navigation | React Navigation (Stack + Bottom Tabs) |
| Backend | Firebase (Firestore, Storage, Auth) |
| PDF Generation | expo-print + expo-sharing |
| Camera / Scanner | expo-camera, expo-image-picker |
| Digital Signature | react-native-signature-canvas |
| Icons | @expo/vector-icons (Ionicons) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Expo Go](https://expo.dev/go) app on your iOS or Android device

### 1. Clone the repo

```bash
git clone https://github.com/vtelx/it-responsibility-form.git
cd it-responsibility-form
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run in Demo Mode (no Firebase needed)

The app ships with `DEMO_MODE = true` and 6 sample records so you can explore the full UI immediately.

```bash
npx expo start
```

Scan the QR code with **Expo Go** on your phone, or press **`w`** to open in your browser.

### 4. Connect Firebase (production use)

#### a. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Sign-in method → **Email/Password**
4. Create your first user in Authentication → Users → Add user
5. Enable **Firestore Database** (production mode)
6. Enable **Storage**

#### b. Add your config

Edit `src/services/firebase.js` and replace the placeholder values with your project's config (found in Project Settings → Your apps → SDK setup):

```js
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: '...',
  appId: '...',
};
```

#### c. Set Firestore rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /responsivas/{id} {
      allow read, write: if request.auth != null;
    }
  }
}
```

#### d. Set Storage rules

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /responsivas/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

#### e. Disable demo mode

In `src/constants/demoData.js`:

```js
export const DEMO_MODE = false;
```

---

## Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── Boton.jsx           Button with variants (primary, outline, danger, ghost)
│   ├── Campo.jsx           Labeled text input
│   ├── SelectorCondicion.jsx  Condition chip selector (New/Good/Fair/Poor)
│   └── TarjetaResponsiva.jsx  Responsibility form list card
├── constants/
│   ├── demoData.js         Demo mode flag + sample records
│   └── theme.js            Colors, spacing, border radius
├── hooks/
│   └── useResponsivas.js   Data fetching hook with loading/error state
├── navigation/
│   └── AppNavigator.jsx    Stack + bottom tab navigator, auth gating
├── screens/
│   ├── LoginScreen.jsx         Email/password login
│   ├── InicioScreen.jsx        Home list with search and filters
│   ├── NuevaResponsivaScreen.jsx  4-step new form wizard
│   ├── DetalleResponsivaScreen.jsx  Record detail, PDF export, decommission
│   └── EstadisticasScreen.jsx   Statistics dashboard
├── services/
│   ├── firebase.js         Firebase app initialization
│   ├── responsivas.js      CRUD operations (auto-switches demo ↔ Firebase)
│   └── mockStore.js        In-memory store for demo mode
└── utils/
    └── pdf.js              HTML template + PDF generation/sharing
```

---

## Responsibility Form Fields

**Employee**
- Full name, employee number, department, job title, email, phone extension, delivered by (IT staff)

**Equipment**
- Type (Laptop, Desktop, Monitor, Phone, Tablet, Printer, Other)
- Brand, model, serial number, inventory number, QR / asset tag
- Physical condition (New / Good / Fair / Poor)
- Included accessories, observations / pre-existing damage

**Attachments**
- Equipment photo (camera or gallery)
- Digital signature

---

## PDF Output

Each generated PDF includes:
- Auto-generated folio number (e.g. `TI-2606-4821`)
- All employee and equipment fields
- Equipment photo (if provided)
- Employee's digital signature
- Terms & conditions statement
- IT staff signature line

---

## License

MIT
