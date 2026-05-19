# BuildNCraft Admin 🛠️📊

[![React Native](https://img.shields.io/badge/React_Native-0.75.4-61DAFB?logo=react&logoColor=black&style=flat-square)](https://reactnative.dev/)
[![Redux](https://img.shields.io/badge/Redux-4.1.2-764ABC?logo=redux&logoColor=white&style=flat-square)](https://redux.js.org/)
[![AI-Powered](https://img.shields.io/badge/Local_AI-Ollama_Enabled-E2E8F0?logo=ollama&style=flat-square)](https://ollama.com)
[![Firebase](https://img.shields.io/badge/FCM-Notifications-FFCA28?logo=firebase&logoColor=black&style=flat-square)](https://firebase.google.com/)

**BuildNCraft Admin** is a premium, high-performance cross-platform mobile application designed specifically for construction administrators, developers, and project managers. Built using React Native and Redux, it integrates advanced financial modeling, live resource trackers, and **local LLM execution (via Ollama)** to offer instant, privacy-first business analytics on project delivery.

---

## 📸 Key Capabilities & Modules

### 1. 📊 Centralized Administrative Intelligence
* **Dynamic Analytics**: A state-of-the-art console summarizing the overall counts of live projects, registered users, tasks, and client records.
* **Financial Oversight**: Deep insight into budgeted amounts, amounts received (expressed in ₹ Crores and Lakhs), percentage collected, and outstanding balance trackers.
* **Monthly Trends**: A dynamic comparative bar chart mapping budget versus actual expenditures month-over-month.

### 2. 🤖 Privacy-First Local AI Business Analyst (Ollama)
* **Predictive Diagnostics**: Direct integration with a local **Ollama** server running models like `Llama 3` or `Mistral`.
* **Natural Language Queries**: Inquire about resource constraints, materials allocation, project bottlenecks, or lead pipelines, and receive structured, actionable, sorted responses.
* **Sentiment Analysis**: Automatic sentiment categorization (Positive/Warning/Neutral) based on real-time construction metrics.

### 3. 🏗️ Resource & Material Management
* **Material Consumption Tracks**: Live volume trackers for core construction elements (cement, steel, aggregate, bricks, sand, etc.).
* **Impact Calculations**: Average consumption calculations per square foot of construction to discover waste points.
* **Horizontal Trend Visualizations**: Instant visual graphs charting top-consumed assets.

### 4. ✅ Project & Task Orchestration
* **Task State Visualizer**: Beautiful circular pie charts reflecting live status distributions (Completed, In-Progress, Delayed, Not Started).
* **Role-Based Workflows**: Custom views mapping tasks and workflows for **Admins**, **Project Managers**, and **Field Engineers**.
* **Personal Workspaces**: Staff-level portals highlighting custom daily to-do lists, assigned files, and recent work history.

### 5. 🔔 Notification System (FCM + Notifee)
* **Push Notifications**: Integrated with **Firebase Cloud Messaging** and **Notifee** for reliable, rich media alerts.
* **Background Sync**: Automated device token registration to coordinate prompt communication between on-site crews and management.

---

## 🏗️ Architecture & Stack

* **Core Framework**: React Native `0.75.4` (Bare Workflow)
* **State Management**: Redux, Redux-Thunk, Redux-Logger, and Redux-Persist for persistent user sessions.
* **Navigation**: React Navigation `v6` (with support for Bottom Tabs, Stack Navigators, and Material Bottom Tabs).
* **Visual Styling**: Sleek slate-themed layout utilizing a vibrant color system (Slate background `#F8FAFC`, Modern Purple `#6C5CE7` accent, and custom font weights).
* **Chart Utilities**: `react-native-chart-kit` for responsive multi-color charting.
* **Localization**: `i18next` & `react-i18next` with support for over 15 languages (English, German, French, Arabic, Dutch, Japanese, Chinese, and more).

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: `v18` or higher
* **Yarn**: `v3.6.4` (configured package manager)
* **Mobile SDKs**: Android Studio (Android SDK 34+) and/or Xcode (for iOS builds)
* **Ollama (Optional for AI features)**: Locally installed and running with `llama3` or `mistral` downloaded.

### 📦 Installation

1. **Clone & Navigate to Workspace**:
   ```bash
   git clone https://github.com/KarthikThimmappagari/MyBuilderAdmin.git
   cd MyBuilderAdmin
   ```

2. **Install Dependencies**:
   Install all modules using `--legacy-peer-deps` to preserve package compatibility:
   ```bash
   npm run setup
   ```
   *Alternatively, if using Yarn:*
   ```bash
   yarn install
   ```

3. **Install Pods (iOS Only)**:
   For macOS workstations targeting iOS deployment:
   ```bash
   cd ios
   pod install
   cd ..
   ```
   *Or use the optimized M1 script:*
   ```bash
   npm run ios-m1
   ```

---

## 🏃 Run the Application

### Metro Bundler
Start the development server:
```bash
npm run start
```

### Android Emulator / Device
Run the Android client:
```bash
npm run android
```

### iOS Simulator
Run the iOS build (Simulator):
```bash
npm run ios
```

---

## 🤖 Configuring Local AI (Ollama)

To use the embedded Business Intelligence Assistant on your mobile emulator/device:

1. **Start Ollama** locally on your workstation:
   ```bash
   ollama run llama3
   ```
2. Make sure the Ollama API is exposed on your network. The application automatically maps localhost to Android's emulator gateway (`10.0.2.2`).
3. If running on a physical phone, update the `ollamaBaseUrl` inside `app/config/setting.js` to match your desktop's local IP address (e.g., `http://192.168.1.50:11434`).

---

## 🛠️ Project Structure

```text
buildNcraft_admin/
├── app/
│   ├── actions/          # Redux Action dispatchers
│   ├── assets/           # Dynamic images, vectors, and font assets
│   ├── components/       # Reusable layout primitives, lists, and cards
│   ├── config/           # App settings, theme schemes, i18n configurations
│   ├── data/             # Mock datasets and static variables
│   ├── lang/             # Localization dictionary JSON files (multi-language support)
│   ├── navigation/       # Deep Navigator Stacks (Bottom Tabs, Modals, Authed routers)
│   ├── reducers/         # Redux State reducers
│   ├── screens/          # 120+ specialized screens (Admin Dashboard, Vendor, Finance, Tasks)
│   ├── selectors/        # Redux store selectors
│   ├── services/         # FCM, Notifee, and AI Services
│   ├── store/            # Redux Persisted Store setup
│   └── utils/            # Shared formatting, validations, layout animations
├── android/              # Native Android wrapper project
└── ios/                  # Native iOS CocoaPods application wrapper
```

---

## 🔒 Security & Privacy
* **Local Data**: Credentials, themes, and states are securely persisted on-device using `@react-native-async-storage/async-storage` wrapped in Redux-Persist.
* **AI Privacy**: Since analytics prompts are processed via your local Ollama server, your enterprise business metrics never leave your workspace.
