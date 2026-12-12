<p align="center">
  <img src="./assets/images/logo1.png" alt="RasaDeal Logo" width="220" />
</p>

<h1 align="center">RasaDeal — Surplus Food Rescue & Discount Deals App</h1>

<p align="center">
  <strong>Good Food. Great Deals.</strong> • Cross-Platform Mobile App built with React Native (Expo) & Firebase
</p>

---

**RasaDeal** is a cross-platform mobile application built with **React Native (Expo)** for the **ITS 2127 - Advanced Mobile Developer** final examination assignment at **IJSE (GDSE)**.

The app connects local bakeries, cafes, and restaurants in Sri Lanka with nearby customers to rescue fresh surplus food packs at **40%–60% OFF** before closing time—helping customers save money while reducing daily food waste.

---

## 📱 Key Features

- **User Authentication & Account Recovery:**
  - Secure Sign Up, Sign In, and persistent login sessions using **Firebase Authentication** (`AsyncStorage` persistence).
  - **Forgot Password** flow using Firebase password reset emails.
  - Editable **Profile Settings** (update Full Name, Mobile Number, and Shop Details).

- **One-Time Shop Partner Onboarding:**
  - Customers can browse and reserve deals immediately.
  - Any user can register their bakery, cafe, or restaurant once inside the **Post Deal** tab to start publishing surplus food deals.

- **Full CRUD Operations (Cloud Firestore):**
  - **Create:** Publish surplus food deals with Camera/Gallery images, auto-calculated discount percentage, pack quantity, pickup window, and deal expiry duration (`2h`, `4h`, `8h`, `24h`).
  - **Read:** Browse featured highest-discount deals, **All Deals** compact list view, search by food/shop/town, filter by category, and filter by town/GPS location.
  - **Update:** Edit posted deal title, shop name, discounted price, available quantity, and pickup time from **My Deals**.
  - **Delete:** Delete posted deals or cancel reservations (cancelling automatically restores the reserved pack quantity back to the deal).

- **Auto-Expiring Deals & Order Tracking:**
  - Expired deals automatically hide from the Home & All Deals feeds while remaining visible under **Orders** and **Profile** with an `EXPIRED` / `ACTIVE` status badge.
  - Reserving a deal generates a unique Pickup Code (`RD-XXXX`) and QR ticket.

- **Native Device APIs & Integrations:**
  - **Camera & Gallery (`expo-image-picker`):** Capture or upload food pack photos.
  - **GPS Geolocation (`expo-location`):** Auto-detect the user's or shop's current town/city.
  - **Local Notifications (`expo-notifications`):** Real-time device notifications on Sign In, Sign Up, Deal Publish, Order Reserve, Cancel, and Delete.
  - **Confirmation Emails (EmailJS REST API):** Sends a styled HTML order confirmation email with the pickup code when a deal is reserved.
  - **Maps & Direct Call (`Linking`):** Open Google Maps directions or call the shop directly from Deal Details.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | React Native `0.88.1` + Expo SDK `~58` (TypeScript) |
| **Navigation** | Expo Router (Stack & Bottom Tab Navigation) |
| **State Management** | Zustand (`useAuthStore`, `useDealStore`) |
| **Backend & Database** | Firebase Authentication + Cloud Firestore |
| **Animations & UI** | React Native `StyleSheet`, `react-native-reanimated`, `@expo/vector-icons` |
| **Native APIs** | `expo-image-picker`, `expo-location`, `expo-notifications` |
| **Email API** | EmailJS REST API (`fetch`) |

---

## 📂 Project Structure

```text
src/
├── app/
│   ├── _layout.tsx            # Root layout, animated splash screen & auth protection
│   ├── index.tsx              # Initial redirect based on auth state
│   ├── all-deals.tsx          # Compact list view of all active food deals
│   ├── (auth)/
│   │   ├── _layout.tsx        # Auth stack navigator
│   │   ├── login.tsx          # Login screen + Forgot Password modal
│   │   └── register.tsx       # User registration screen
│   └── (dashboard)/
│       ├── _layout.tsx        # Bottom tabs (Home, Post Deal, Orders, Profile)
│       ├── home.tsx           # Location filter, featured carousel, deals feed & details modal
│       ├── add.tsx            # Shop partner registration + Post food deal form
│       ├── orders.tsx         # Reserved pickup tickets & cancellation
│       └── profile.tsx        # User stats, settings modal & My Posted Deals (Edit/Delete)
├── config/
│   └── firebase.ts            # Firebase app, Auth persistence & Firestore setup
├── constants/
│   └── theme.ts               # App color palette & food categories
├── services/
│   ├── authService.ts         # Firebase Auth & user profile helpers
│   ├── dealService.ts         # Firestore CRUD for shops, deals & reservations
│   └── notifyService.ts       # Local notifications & EmailJS confirmation email
└── store/
    ├── useAuthStore.ts        # Global authentication state (Zustand)
    └── useDealStore.ts        # Global deals, reservations & shop state (Zustand)
```

---

## 🚀 Setup & Run Instructions

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo Go** app installed on Android/iOS (for testing) or an Android Emulator

### 1. Clone the Repository
```bash
git clone https://github.com/himashakashmira/RasaDeal.git
cd RasaDeal
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Firebase & EmailJS
- Ensure your Firebase project configuration is set in `src/config/firebase.ts` (with Email/Password Auth and Cloud Firestore enabled).
- Configure your EmailJS keys (`EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`) in `src/services/notifyService.ts`.

### 4. Start the Application
```bash
npx expo start
```
- Press **`a`** to run on an Android Emulator, or scan the QR code with the **Expo Go** app on your physical device.

---

## 📦 Android APK Build

This project uses **Expo Application Services (EAS)** to generate the installable Android APK: 

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

- **Download APK:** *( https://github.com/himashakashmira/RasaDeal/releases/download/v1.0.0/RasaDeal-v1.0.apk )*

---

## 👨‍💻 Author & Module Info

- **Developer:** Himasha Kashmira
- **Program:** Graduate Diploma in Software Engineering (GDSE) — IJSE
- **Module:** ITS 2127 - Advanced Mobile Developer (AMD)
- **Course Coordinator:** Shamodha Sahan
