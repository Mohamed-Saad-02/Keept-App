# Vault App Settings & Configuration Guide

This document details the configuration settings, developer sandbox utilities, and backing state stores implemented in the **Vault** personal finance application.

---

## 🛠️ Settings Screen UI (`src/app/(tabs)/settings.tsx`)

The settings panel provides access to user preferences and database diagnostic options:

### 1. User Profile Mock
* **Client Type**: Displays "Offline Client" in a local "MVP Sandbox".
* **Data Protocol**: Labeled as "Offline-First" to represent local storage execution.

### 2. General Configuration
* **Active Currency**: 
  * Select from **USD**, **EUR**, **GBP**, **PKR**, or **JPY**.
  * Modifying this instantly updates formatting symbols across the Home, Transactions, and Budgets dashboards.
* **Haptic Feedback**: 
  * A standard toggle switch to enable or disable tactile response feedback on key actions (e.g. adding transactions, deleting budgets, navigating dates).

### 3. Developer Sandbox
* **Seed Mock Records**: Wipes out the current store and loads 6 months of historical transactions (rent, groceries, gas, subscriptions) and budget targets. Highly useful for diagnosing charts and limit warnings.
* **Wipe Store**: Clears all local MMKV storage partitions (wiping transactions, custom categories, and budgets) to start with a blank database.

---

## 💾 Settings State Store (`src/store/settingsStore.ts`)

Preferences are backed by `useSettingsStore` and persisted offline using **MMKV Fallback Storage** inside `settings-storage`.

### Core Preferences Schema (`UserPreferences` in `src/types/index.ts`)

| Property Name | TypeScript Type | Default Value | Purpose |
| :--- | :--- | :--- | :--- |
| `currency` | `string` | `"USD"` | Primary formatting code for currency displays (e.g. `USD`, `EUR`). |
| `theme` | `"light" \| "dark" \| "system"` | `"system"` | Visual appearance style (dark mode primary). |
| `hapticsEnabled` | `boolean` | `true` | Enables or disables Taptic Engine triggers on user interaction. |
| `biometricsEnabled` | `boolean` | `false` | Gatekeeper flag for face ID / fingerprint verification on start (placeholder for future implementation). |
| `locale` | `string` | `"en-US"` | Local regional formatting reference for numbers and dates. |

### Store Actions

* `setCurrency(currency: string)`: Updates the pricing prefix.
* `setHapticsEnabled(enabled: boolean)`: Toggles vibration patterns.
* `setTheme(theme: ThemePreference)`: Toggles light/dark styling.
* `updatePreferences(updates)`: Bulk updates partial preferences objects.
* `resetPreferences()`: Resets all attributes to their defaults.
