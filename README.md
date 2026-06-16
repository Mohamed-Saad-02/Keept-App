# Keept 📱

<p align="center">
  <b>An offline-first, privacy-respecting personal finance tracker for mobile devices.</b>
</p>

<p align="center">
  <img src="./docs/screenshots/home.png" width="200" alt="Home Dashboard" />
  <img src="./docs/screenshots/analytics.png" width="200" alt="Analytics Dashboard" />
  <img src="./docs/screenshots/budgets.png" width="200" alt="Budget Tracking" />
  <img src="./docs/screenshots/transactions.png" width="200" alt="Transactions Ledger" />
</p>

---

## 💡 Main Idea & Key Features

**Keept** is a high-performance, local-first personal finance application designed for users who want full control over their financial data. It allows tracking income and expenses, setting category-specific budget limits, and gaining rich mathematical insights without sending any data over the internet.

### 🌟 Core Tenets & Features

- **🔒 Privacy by Design**: 100% of your financial logs are kept strictly on your physical device. No external databases, no cloud synchronization, and zero trackers.
- **⚡ Instantaneous UI**: Operations like adding a transaction, deleting a budget, and viewing charts run instantly with zero network latency, backed by direct synchronous memory mapping.
- **🎨 Premium Aesthetics**: A dark-mode first interface utilizing a curated color palette (emerald active tokens, zinc surfaces), smooth haptic feedback integrations, and fluid animations.
- **🌍 Global Accessibility**: Built-in support for bi-directional layout rendering, supporting English (Left-to-Right) and Arabic (Right-to-Left) with dynamic locale formatting.
- **📊 Dynamic Insights**: Local rule-based analytics engine that processes spending velocities, alert conditions, and category shares on the fly.

---

## 🚀 Getting Started

Follow these instructions to set up the development environment and run Keept locally.

### Prerequisites

Ensure you have the following installed on your local machine:

- [Node.js](https://nodejs.org/) (v18.x or newer recommended)
- [Expo Go app](https://expo.dev/go) on your Android or iOS device (or an emulator configured via Android Studio / Xcode)

### Installation & Run

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/mohamedsaad30112002/keept.git
    cd keept
    ```

2.  **Install project dependencies:**

    ```bash
    npm install
    ```

3.  **Start the Expo development server:**

    ```bash
    npx expo start
    ```

4.  **Launch the application:**
    - Scan the QR code printed in the terminal with your physical device's camera or the Expo Go app.
    - Press `a` to run on an Android emulator.
    - Press `i` to run on an iOS simulator.

---

## 🛠️ Technology Stack

Keept uses a modern, robust React Native ecosystem:

- **Mobile Platform**: [Expo v56.0.0](https://docs.expo.dev/versions/v56.0.0/) / React Native
- **Routing & Navigation**: [Expo Router](./src/app/_layout.tsx) (File-based router)
- **State Management**: [Zustand](./src/store/transactionStore.ts) (Configured with selective persistence models via `partialize`)
- **Local Storage**: [React Native MMKV](./src/services/storage.ts) (Synchronous, ultra-fast key-value storage)
- **Styling**: Tailwind CSS via [NativeWind](https://www.nativewind.dev/)
- **UI Components & Icons**: [lucide-react-native](https://lucide.dev/) and [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) for transition micro-animations

---

## 🏗️ Architecture & Data Flow

Keept operates entirely on a local data cycle. User actions update the store, which triggers reactive rendering in the UI components and instantly persists to MMKV.

```mermaid
graph TD
    User([User Action]) --> UI[React Native UI Components]
    UI -->|Dispatches CRUD & Updates| Store[Zustand Stores]
    Store -->|Synchronously serializes payload| Storage[MMKV Storage Adapter]
    Store -->|Exposes reactive array updates| useAnalytics[useAnalytics Hook]
    useAnalytics -->|Invokes mathematical models| analyticsHelpers[analyticsHelpers Engine]
    analyticsHelpers -->|Outputs real-time insights & stats| UI
```

### 🧠 Smart Analytics Engine

The statistics engine configured in [`./src/features/analytics/domain/analyticsHelpers.ts`](./src/features/analytics/domain/analyticsHelpers.ts) is entirely **currency-agnostic** and operates on percentage-based dynamics rather than fixed target amounts:

- **Savings Rate**: Computed dynamically using:
  $$\text{Savings Rate} = \frac{\text{Month Income} - \text{Month Expenses}}{\text{Month Income}} \times 100$$
- **Dynamic Threshold Warnings**: Fired based on relative weights (e.g., triggering a high-spending insight if a single category exceeds `15%` of total monthly income, or `20%` of expenses if no monthly income is recorded).
- **Spending Velocity**: Calculates week-over-week spending ratios to detect rapid acceleration in budget consumption:
  $$\text{Velocity} = \frac{\text{Current 7d Spend} - \text{Previous 7d Spend}}{\text{Previous 7d Spend}} \times 100$$

---

## 🗃️ Core Data Models

The local database schemas are defined inside [`./src/types/index.ts`](./src/types/index.ts):

### Transaction Schema

```typescript
export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  categoryId: string;
  note?: string;
  date: string; // ISO Date (YYYY-MM-DD)
  paymentMethod?: string; // e.g. "cash" | "card" | "bank_transfer"
}
```

### Budget Schema

```typescript
export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: number; // 0-indexed (0 = January)
  year: number;
  createdAt: string;
  updatedAt: string;
}
```

### Category Schema

```typescript
export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name matching Lucide registry
  color: string; // Theme hex color or active token
  type: "income" | "expense";
}
```

---

## 🚦 Navigation & Screen Flow

Routing is managed through file-based organization in the [`./src/app`](./src/app) directory:

1.  **Dashboard Home ([`./src/app/(tabs)/index.tsx`](<./src/app/(tabs)/index.tsx>))**: Aggregates net worth balance, cash flow statistics, dynamic savings rates, quick-action pads, and real-time insights cards.
2.  **Analytics ([`./src/app/(tabs)/analytics.tsx`](<./src/app/(tabs)/analytics.tsx>))**: Interactive charts showcasing monthly trend bars, categorical expense shares, and transaction velocities.
3.  **Budgets ([`./src/app/(tabs)/budgets.tsx`](<./src/app/(tabs)/budgets.tsx>))**: A visual watch-list displaying progress indicators with colored alerts (green/orange/red) as category expenditures approach thresholds.
4.  **Settings ([`./src/app/(tabs)/settings.tsx`](<./src/app/(tabs)/settings.tsx>))**: Controls currency indicators, localization toggles, biometric parameters, and developer controls to seed fake data sets or reset MMKV storage partitions.
5.  **Transactions Log ([`./src/app/transactions.tsx`](./src/app/transactions.tsx))**: An expandable database log grouped by date, offering fuzzy text search, filter modifications, and swipe-to-delete logic backed by a temporary undo buffer.
6.  **Add/Edit Modal ([`./src/app/add-transaction-modal.tsx`](./src/app/add-transaction-modal.tsx))**: A bottom-sheet presentation modal that loads category lists dynamically depending on the selected transaction flow type.
