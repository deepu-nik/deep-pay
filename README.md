# DeepPay

A cross-platform expense-sharing and personal finance companion built with **React Native, Expo, TypeScript and Firebase**. DeepPay brings account management, friend connections, groups, expense splitting, settlement tracking, UPI QR handoff and personal spending insights into one mobile app.

> **Project status:** Active development. The `feature/upi-qr-experience` branch contains the Firebase-connected application implementation. DeepPay records and organizes payment-related information; it does not itself transfer money or verify bank transactions.

## Highlights

### Accounts and profiles
- Email/password sign-up and sign-in with Firebase Authentication.
- Password reset, profile updates and persistent authentication state.
- User profile documents stored in Cloud Firestore.

### Friends and usernames
- Claim a unique username (3–20 lowercase letters, numbers or underscores).
- Find another DeepPay account by username.
- Send, receive, accept and decline friend requests.
- View accepted friendships and manage friend connections.

### Groups and shared expenses
- Create and manage groups with member roles.
- Invite people using group invitation links.
- Add group expenses with a payer, participants, category and notes.
- Split expenses using supported split methods, with amount validation.
- View group expenses and calculate member balances.
- Record settlement activity and let the recipient confirm or reject a payer-reported settlement.
- Store shared group data in Cloud Firestore so authorized group members work with the same cloud records.

### UPI and QR tools
- Generate a personal receive QR from a UPI ID entered by the account owner.
- Scan UPI payment QR codes or plain UPI IDs using the device camera.
- On supported Android devices, hand off a standard UPI payment request to an installed UPI app.
- Optionally record a transfer reported by the payer, including a reference/UTR entered by the user.

**Important:** UPI support is an external-app handoff, not payment processing. DeepPay is not a UPI PSP, TPAP, bank or payment gateway. It does not debit accounts, verify UTRs, receive bank callbacks or confirm that a transfer succeeded. Payer-reported transfers are not bank-verified. Group settlements remain subject to recipient confirmation.

### Insights and budgets
- Personal spending summaries by month and category.
- Daily average and previous-month comparisons when data is available.
- Monthly category budgets stored against the signed-in user's account.
- Budget progress based on recorded expense shares.

UPI handoff records are excluded from spending analytics because they are user-reported rather than bank-verified. Budgets are planning tools and do not reserve or restrict money.

## Technology

| Area | Tools |
|---|---|
| Mobile application | React Native, Expo |
| Language | TypeScript |
| Navigation | Expo Router |
| Authentication | Firebase Authentication |
| Cloud database | Cloud Firestore |
| Local auth persistence | React Native AsyncStorage |
| QR generation | `react-native-qrcode-svg`, `react-native-svg` |
| QR scanning | Expo Camera |
| Icons | Expo Vector Icons |
| Type checking | TypeScript |

## Architecture

The application is organized by responsibility:

- `app/` — Expo Router screens and route layouts.
- `src/components/` — reusable interface components.
- `src/context/` — shared application and authentication context.
- `src/hooks/` — feature-level state and screen logic.
- `src/lib/` — Firebase initialization and shared integrations.
- `src/services/firebase/` — authentication, friends, groups, expenses, settlements, budgets, activity and UPI-related data operations.
- `src/services/analytics/` — spending insight calculations.
- `src/services/upi/` — UPI parsing and handoff helpers.
- `src/types/` — shared domain and application types.
- `firestore.rules` — Firestore access-control rules.
- `firestore.indexes.json` — Firestore composite index definitions.

The Firebase client SDK is used directly from the mobile app; this branch does not depend on a custom Express/MongoDB API server or Firebase Cloud Functions for its core flows.

### Cloud data and synchronization

Firebase Authentication provides each account with a stable UID. Firestore stores user profiles, username mappings, friend requests, friendships, groups, group memberships, expenses, settlements, budgets and related records. Access is governed by the repository's Firestore Security Rules.

Group members access shared records from the same Firestore group data. The current service layer uses Firestore document and collection reads/writes; do not assume every screen maintains a continuous Firestore snapshot listener or that every update is bank-verified. Validate the exact APK behavior and current implementation before describing a feature as guaranteed instant live synchronization.

## Getting started

### Prerequisites
- Node.js and npm.
- Expo-compatible Android or iOS device, or an emulator/simulator.
- A Firebase project with Authentication and Cloud Firestore enabled.

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/deepu-nik/deep-pay.git
cd deep-pay
npm install
```

### 2. Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web app in the Firebase project and copy its configuration.
3. Enable **Email/Password** under Authentication → Sign-in method.
4. Create a Cloud Firestore database.
5. Copy the example environment file:

```bash
cp .env.example .env
```

6. Add the Firebase Web app configuration values to `.env`:

```dotenv
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
```

7. Publish the Firestore rules and indexes from this repository to the same Firebase project used by the app.

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

Do not deploy permissive test-mode rules. Firebase client configuration is included in the app at build time; never place a Firebase Admin service-account private key or other server secret in the mobile app or commit it to the repository. Firestore Security Rules are essential because the client talks directly to Firestore.

### 3. Run the application

```bash
npm run typecheck
npx expo start -c
```

Open the project with an Expo-compatible device or emulator. If a dependency is missing in your environment, install the Expo-compatible version with `npx expo install <package>`.

## Firestore data model

The main collections and subcollections include:

- `users/{uid}` — private account profile.
- `userHandles/{uid}` and `usernames/{username}` — account username and unique username lookup.
- `friendRequests/{requestId}` — incoming and outgoing friend requests.
- `friendships/{friendshipId}` — accepted connection between two accounts.
- `groups/{groupId}` — group metadata and member UIDs.
- `groups/{groupId}/members/{uid}` — group member details and role.
- `groups/{groupId}/expenses/{expenseId}` — shared expense records.
- `groups/{groupId}/settlements/{settlementId}` — settlement records and confirmation status.
- `users/{uid}/expenses/{expenseId}` — personal expense records.
- `users/{uid}/groupMemberships/{groupId}` — user's group membership index.
- `users/{uid}/budgets/{category}` — monthly category budget settings.
- `groupInvites/{inviteId}` — group invitation records.

Currency amounts are represented in integer minor units (paise) in the expense engine to avoid floating-point currency arithmetic.

## Important limitations

- DeepPay does not execute UPI payments or connect to a bank account.
- A UPI reference/UTR entered by a user is not independently verified.
- A payer-reported settlement is not treated as confirmed until the recipient confirms it in the app.
- The client-side split validation is not a substitute for a trusted server-side financial ledger or independent audit.
- Legacy mock data stored locally is not automatically migrated to Firebase; old sample IDs must not be treated as real Firebase account UIDs.
- Firebase Spark plan quotas and limits apply to the connected project.
- Continuous real-time listener behavior should only be claimed for screens where it has been explicitly implemented and tested.

## Development notes

Run the TypeScript check before committing changes:

```bash
npm run typecheck
```

Keep Firebase configuration in local environment files, keep secrets out of Git, and update Firestore rules and indexes whenever the data model or access patterns change.

## Roadmap

Potential areas for continued development include:
- Firestore snapshot listeners for consistently live group and expense updates across active devices.
- Stronger server-side validation and audit/correction workflows for shared financial records.
- Push notifications for friend requests, group invitations and settlement updates.
- Receipt capture and expense extraction.
- Further accessibility, testing and performance improvements.

---

**Built as a student software project** to explore mobile application development, authentication, cloud databases, data modeling, expense-splitting logic and practical product development.
