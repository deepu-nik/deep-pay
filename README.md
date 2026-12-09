# DeepPay 💸

### Shared Expense Tracking & Bill Splitting · React Native · Expo

DeepPay is a mobile app prototype focused on making shared expenses easier to record, split, and manage with friends and groups.

I'm building it frontend-first as a learning and development project. The current public version focuses on the mobile experience and core expense-management flows, using local mock services and on-device persistence.

> **Current status:** Active development · Frontend prototype  
> **Important:** DeepPay is not a payment app or financial service. It does not transfer money, process UPI payments, or connect to a live banking/payment network.

## ✨ What the current prototype includes

- **Onboarding and local account flow:** welcome, sign-in, and profile setup screens using mock authentication.
- **Dashboard:** an overview of expense and group information.
- **Expense creation:** record a description, category, payer, participants, and optional group.
- **Flexible splitting:** divide an expense equally, by custom amounts, or by percentages, with input validation.
- **Groups and friends:** create and edit groups and manage a local friends list.
- **Expense and settlement UI:** screens for viewing group expenses and settlement-related information.
- **Local persistence:** keep prototype profile and app data on the device using AsyncStorage.
- **Reusable UI:** shared components, hooks, service modules, and theme configuration.

The prototype uses local data and mock service implementations. User accounts, friends, groups, and expenses are not synced across devices or stored on a production backend.

## 🧰 Tech stack

| Area | Technology |
|---|---|
| Mobile framework | React Native |
| Development platform | Expo SDK 58 |
| Navigation | Expo Router |
| Language | TypeScript |
| Local persistence | AsyncStorage |
| UI support | React Native Safe Area Context, Expo Vector Icons |
| Type checking | TypeScript |

## 🏗️ Architecture

The codebase separates navigation, screen-level features, reusable UI, app state, services, types, and design tokens.

```text
app/                    # Expo Router routes and navigation
src/
  components/           # Reusable UI components
  config/               # App and brand configuration
  constants/            # Shared constants
  context/               # App-level state and providers
  hooks/                 # Feature and screen hooks
  screens/               # Screen-level modules
  services/
    mock/                # Mock data and local persistence
  theme/                 # Theme, colors, and design tokens
  types/                 # TypeScript domain types
docs/
  DEVELOPMENT.md         # Development workflow and standards
  PRD.md                 # Product requirements and roadmap
```

The intended dependency flow is:

```text
Screen
  ↓
Hook / State
  ↓
Service Interface
  ↓
Mock Service (current implementation)
  ↓
Local data / AsyncStorage
```

This keeps screens separate from data-storage details. The longer-term plan is to replace mock service implementations with backend-connected services while keeping the UI-facing service contracts stable.

## 🚀 Run locally

### Requirements

- Node.js and npm
- Expo-compatible Android or iOS device/emulator
- Expo Go for compatible preview workflows

### Installation

```bash
git clone https://github.com/deepu-nik/deep-pay.git
cd deep-pay
npm install
npx expo start
```

Follow the Expo CLI instructions to open the app on a device or emulator.

### Type check

```bash
npm run typecheck
```

## 🔒 Current limitations

This repository represents a development prototype, not a production-ready financial product.

- Authentication is mocked; there is no production identity or account system.
- App data is stored locally; there is no cloud database or cross-device synchronisation.
- There are no live UPI transfers, payment processing, or banking integrations.
- Do not enter real financial credentials or sensitive personal information while testing.

## 🗺️ Direction / planned work

The project is being developed in stages:

1. Refine the expense, group, and split flows.
2. Improve validation, edge cases, and local data reliability.
3. Define and test stable service/API contracts.
4. Explore secure authentication and cloud persistence.
5. Consider payment handoff and additional features only after the core experience and relevant safeguards are validated.

Items in this list are plans, not claims about features currently available in the prototype.

## 🧑‍💻 Development approach

DeepPay is an AI-assisted learning and development project. I use AI tools as aids for planning, understanding APIs, debugging, and reviewing implementation approaches. I also work through the code, test flows, investigate issues, and use the project to strengthen my understanding of React Native, TypeScript, application architecture, and product development.

For more detail, see the [development guide](docs/DEVELOPMENT.md) and [product requirements](docs/PRD.md).

## 📌 Project links

- [Source code](https://github.com/deepu-nik/deep-pay)
- [Issues and development tracking](https://github.com/deepu-nik/deep-pay/issues)

---

*Built as a student project by Deepu Sharma · Computer Science Engineering · Pune, India*
