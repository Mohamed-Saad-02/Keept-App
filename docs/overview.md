# Vault App: Project Overview & Architecture Flow

This document details the core vision, architecture, user flow, and state management systems implemented in **Vault**, an offline-first, privacy-respecting personal finance mobile application.

---

## 💡 Main Idea & Project Goal

**Vault** is designed as a local-first, highly responsive personal finance tracker that empowers users to log transactions, structure category-based budgets, and analyze spending behavior. 

Key product tenets include:
* **Privacy by Design**: All transaction data is stored 100% locally on the device with zero cloud dependency.
* **Instantaneous UI**: By using local-first storage, there is no network lag when navigating, creating transactions, or calculating trends.
* **Rule-based Analytics**: Local calculation helper engines compute insights, spending velocity, and savings rates on the fly to help users build better financial habits.
* **Premium Aesthetics**: Engineered with a unified design system featuring dark-mode backgrounds, custom gradients, micro-animations, tactile haptic responses, and clean layout components.
* **Global Accessibility**: Localized out-of-the-box with bilingual translation support for English (LTR) and Arabic (RTL).

---

## 🛠️ Technology Stack & Core Components

Vault is built upon the following foundation:

1. **Mobile Platform & Runtime**: [Expo v56.0.0](https://docs.expo.dev/versions/v56.0.0/) / React Native.
2. **Routing & Screen Flows**: [Expo Router](https://docs.expo.dev/router/introduction) using file-based routing.
3. **Styling**: Tailwind CSS via [NativeWind](https://www.nativewind.dev/) and Custom CSS configurations.
4. **State Management**: [Zustand](https://github.com/pmndrs/zustand) for reactive global stores.
5. **Persistence Storage**: Synchronous, high-speed storage backed by [MMKV](https://github.com/mrousavy/react-native-mmkv) wrappers.
6. **Icons & Animations**: [lucide-react-native](https://lucide.dev/) icons and [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) transitions.

---

## 🗄️ Core Data Models

The local storage schemas are defined in [src/types/index.ts](file:///e:/M_Saad/Projects/Apps/finance/src/types/index.ts):

### 1. Transaction
Represents a recorded cash flow instance.
```typescript
interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  categoryId: string;
  note?: string;
  date: string;              // ISO date string (YYYY-MM-DD)
  paymentMethod?: string;    // e.g. "cash", "card", "bank_transfer"
}
```

### 2. Budget
Defines a spending cap for a specific category within a monthly duration.
```typescript
interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: number;             // 0-indexed (0 = January, 11 = December)
  year: number;
  createdAt: string;
  updatedAt: string;
}
```

### 3. Category
Financial tags matching transactions to custom icons and colors. Predefined templates exist in [src/constants/categories.ts](file:///e:/M_Saad/Projects/Apps/finance/src/constants/categories.ts).
```typescript
interface Category {
  id: string;
  name: string;
  icon: string;              // Lucide icon key name
  color: string;             // Tailwind color / Hex reference
  type: "income" | "expense";
}
```

---

## 🔄 Application Architecture & Data Flow

Vault manages flow separation through distinct state stores and clean domain helpers. Below is a block overview of the data pipeline:

```mermaid
graph TD
    User([User Interaction]) --> View[React Native Screens]
    View -->|Triggers UI Events & CRUD Actions| Store[Zustand Stores]
    Store -->|Syncs/Serializes State Offline| DB[Local MMKV Storage]
    
    Store -->|Injects Reactive Arrays| AnalyticsHook[useAnalytics Hook]
    AnalyticsHook -->|Computes| AnalyticsEngine[analyticsHelpers Domain]
    AnalyticsEngine -->|Outputs Stats, Insights & Trends| View
```

### 1. State Store Layer
* **Transaction Store ([src/store/transactionStore.ts](file:///e:/M_Saad/Projects/Apps/finance/src/store/transactionStore.ts))**: Controls transactional entries, monthly budgets, custom categories, filters, and active deletion undo buffers. Highly optimized using Zustand's `partialize` to exclude transient states (like search queries and UI state filters) from long-term storage serialization.
* **Settings Store ([src/store/settingsStore.ts](file:///e:/M_Saad/Projects/Apps/finance/src/store/settingsStore.ts))**: Manages device-level details such as theme configurations, active currency, biometrics flags, locale setting, and haptic toggle status. See [docs/settings.md](file:///e:/M_Saad/Projects/Apps/finance/docs/settings.md) for more detail.

### 2. Localization Core ([src/lib/i18n/index.ts](file:///e:/M_Saad/Projects/Apps/finance/src/lib/i18n/index.ts))
Handles translations mapping dynamically using:
* English translations stored in [src/locales/en.ts](file:///e:/M_Saad/Projects/Apps/finance/src/locales/en.ts)
* Arabic translations stored in [src/locales/ar.ts](file:///e:/M_Saad/Projects/Apps/finance/src/locales/ar.ts)
Includes automatic layout direction alignment for Right-to-Left writing.

---

## 🚦 Navigation & Screen Flow

Vault utilizes Expo Router stacks to handle flow paths:

```mermaid
graph TD
    RootLayout[src/app/_layout.tsx] --> TabGroup[src/app/(tabs)/_layout.tsx]
    RootLayout -.->|Modal Presentation| AddTxModal[src/app/add-transaction-modal.tsx]
    
    TabGroup --> Tab1[Home Index]
    TabGroup --> Tab2[Analytics]
    TabGroup --> Tab3[Add Placeholder]
    TabGroup --> Tab4[Budgets]
    TabGroup --> Tab5[Settings]
    
    Tab1 -->|Router Push| FullTxHistory[src/app/transactions.tsx]
    Tab3 -->|Intercepts & Navigates| AddTxModal
    FullTxHistory -->|Edit Transaction| AddTxModal
```

### 1. Root Router Stacks ([src/app/_layout.tsx](file:///e:/M_Saad/Projects/Apps/finance/src/app/_layout.tsx))
Defines the overall container. The main application lives inside a `Stack` navigator, presenting the tab bar by default and keeping `add-transaction-modal` as a bottom-up presentation sheet.

### 2. Main Tab Group ([src/app/(tabs)/_layout.tsx](file:///e:/M_Saad/Projects/Apps/finance/src/app/(tabs)/_layout.tsx))
Provides navigation between primary app workspaces:

* **Home Dashboard (`index.tsx`)**:
  - Displays greeting states and the primary Net Worth balance.
  - Summarizes current month cash flow metrics (Income, Expenses, Savings Rate %).
  - Implements quick actions to add income, add expenses, view history, or view stats.
  - Lists dynamic insights feed (e.g. alert on low savings rates or expensive weekdays).
  - Renders recent activity (top 3 transactions) with rapid editing access.
  
* **Analytics Workstation (`analytics.tsx`)**:
  - Visualizes overall income vs. expense cash flows.
  - Displays monthly expense trends over a 6-month timeline.
  - Computes top spending categories by percentage.
  - Generates diagnostic messages based on transaction velocity.
  
* **Add Transaction Interceptor (`add-placeholder.tsx`)**:
  - A mock tab button centered in the bottom bar. It intercepts standard routing actions, issues tactile haptic feedback, and programmatically launches the slide-up transaction modal.
  
* **Budgets Watch (`budgets.tsx`)**:
  - Displays a category-by-category limit layout.
  - Tracks spent amounts against the monthly cap using reactive visual progress bars.
  - Color thresholds highlight safe categories (green), border warning zones (orange), and exceeded budget alerts (red).
  
* **Settings Dashboard (`settings.tsx`)**:
  - Enables toggling localization parameters, theme modes, haptic selectors, and mock databases.
  - Contains developer commands to seed mock registers for layout diagnostics or wipe stored data entirely.

### 3. Dedicated Views
* **Transactions Log (`src/app/transactions.tsx`)**:
  - A comprehensive registry of user logs grouped by date headings (Today, Yesterday, This Week, Older).
  - Features real-time search queries and category filters.
  - Houses the advanced filters slide-out overlay (flow type selection, range start and end dates).
  - Implements swipe-to-delete actions accompanied by a temporary slide-up "Undo" notification banner.
* **Transaction Input Sheet (`src/app/add-transaction-modal.tsx`)**:
  - Handles both creating new transactions and modifying existing entries.
  - Auto-populates categories dynamically based on the active Flow Type toggle (Income vs Expense).

---

## 📈 Analytics & Calculations Engine

The app's visual charts and rules feed off calculated analytics generated in [src/features/analytics/domain/analyticsHelpers.ts](file:///e:/M_Saad/Projects/Apps/finance/src/features/analytics/domain/analyticsHelpers.ts):

* **Savings Rate Calculations**:
  $$\text{Savings Rate} = \frac{\text{Current Month Income} - \text{Current Month Expenses}}{\text{Current Month Income}} \times 100$$
  If Net Savings fall below 10%, a warning card is appended to the dashboard.
* **Spending Velocity**:
  Calculates the difference between spending in the last 7 days against the previous 7 days to flag rapid spending increases:
  $$\text{Velocity} = \frac{\text{Current 7d Spend} - \text{Previous 7d Spend}}{\text{Previous 7d Spend}} \times 100$$
* **Weekday Expense Peak**:
  Scans all transactions to discover which calendar day has the highest volume of outgoing transactions (e.g. identifying weekend spending behaviors).
* **Category Share**:
  Aggregates expenses relative to overall monthly outflows to generate category percentage profiles.
