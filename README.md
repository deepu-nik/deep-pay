# DeepPay

A student-built mobile app prototype for tracking shared expenses, splitting bills, and organizing groups.

DeepPay is being developed frontend-first with React Native and Expo. The current public version uses local mock services and local persistence so that the main user flows can be designed and tested before backend integration.

> **Project status:** Active development — frontend prototype  
> **Important:** This is not a live payment service. It does not process UPI payments, move money, or provide production financial services.

## Current prototype features

- Welcome, sign-in, and profile-creation flows using mock authentication.
- Local session and profile persistence with AsyncStorage.
- Home dashboard with expense and group summaries.
- Add expenses with descriptions, categories, payer, participants, and optional group.
- Split expenses equally, by custom amounts, or by percentages, with total validation.
- Create and edit groups and manage a local friends list.
- Group expense views and settlement-related screens.
- Reusable UI components, hooks, service modules, and a shared theme system.

The current data layer uses mock services. Accounts, friends, groups, expenses, and related data are local prototype data; they are not yet synchronized between devices or backed by a production server.

## Technology stack

- React Native
- Expo SDK 58
- Expo Router
- TypeScript
- AsyncStorage
- React Native Safe Area Context
- Expo Vector Icons

## Architecture

The project separates screens, reusable components, hooks, services, types, and theme configuration.

```text
app/                  # Expo Router screens and navigation
src/
  components/         # Reusable UI components
  config/             # App and brand configuration
  constants/          # Shared constants
  context/            # App-level state and providers
  hooks/              # Screen and domain hooks
  screens/            # Screen-level modules
  services/mock/      # Local mock data and persistence
  theme/              # Theme, colors, and design tokens
  types/              # TypeScript domain types
docs/
  DEVELOPMENT.md      # Development workflow
  PRD.md              # Product requirements
```

The intended flow is:

`Screen → Hook / State → Service → Data interface`

Mock services currently provide the data layer. Backend services and authenticated cloud APIs are planned for a later integration phase.

## Run locally

### Requirements

- Node.js (compatible with the installed Expo SDK)
- npm
- Expo Go for compatible preview flows, or an Android/iOS development environment for native builds

### Setup

```bash
git clone https://github.com/deepu-nik/deep-pay.git
cd deep-pay
npm install
npx expo start
```

Run the TypeScript check:

```bash
npm run typecheck
```

## Current limitations

- Authentication is a local mock flow, not production authentication.
- Data is stored locally; there is no cross-device synchronization.
- No live UPI transfer or payment processing.
- No production backend or cloud database is connected in this prototype.
- Do not use real financial or personal data when testing.

## Roadmap

1. Refine and test the core expense, group, and split flows.
2. Improve edge-case handling and local data reliability.
3. Design and validate backend interfaces.
4. Integrate secure authentication and cloud persistence.
5. Add payment handoff and other features only after the relevant flows and safeguards are validated.

## Development approach

This is an AI-assisted learning and development project. AI tools are used as aids for planning, understanding APIs, debugging, and reviewing implementation options. I use the project to practise reading and adapting code, testing user flows, investigating issues, and understanding how the app is structured.

The goal is to keep improving the implementation while building a stronger understanding of the technologies behind it.
