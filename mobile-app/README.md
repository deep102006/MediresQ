# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
# MediResQ 🚑
### Emergency Medical Response and Coordination System

MediResQ is an emergency medical response platform designed to improve coordination between patients, ambulance services, and hospitals.

The system provides three dedicated portals within one application:

- **User Portal:** For requesting emergency ambulance assistance.
- **Ambulance Portal:** For ambulance personnel to receive and manage emergency requests.
- **Hospital Portal:** For hospitals to manage bed availability, emergency requests, and patient information.

---

## 1. Key Features

### User Portal
- User dashboard and profile.
- Emergency SOS request functionality.
- Hospital discovery.
- Ambulance assistance.
- Activity tracking.

### Ambulance Portal
- Ambulance personnel dashboard.
- Online/offline availability.
- Incoming emergency request notifications.
- Accept or decline requests.
- Active trip management.
- Trip stage tracking and trip history.

### Hospital Portal
- Hospital dashboard.
- Bed availability management.
- Incoming emergency requests.
- Patient management.
- Patient status and triage management.
- Hospital profile and settings.

---

## 2. Technology Stack

- React Native
- Expo
- TypeScript
- Expo Router
- React Context API
- Expo Linear Gradient
- Expo Blur
- React Native Vector Icons

---

## 3. Project Structure

```text
MediResQ/
│
├── mobile-app/
│   ├── src/
│   │   ├── app/
│   │   │   ├── User Portal Screens
│   │   │   ├── Ambulance Portal Screens
│   │   │   ├── Hospital Portal Screens
│   │   │   ├── ambulance-trip-context.tsx
│   │   │   └── _layout.tsx
│   │   │
│   │   └── constants/
│   │       └── theme-context.tsx
│   │
│   ├── assets/
│   ├── package.json
│   └── app.json
│
├── .gitignore
└── README.md
```

---

## 4. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js (LTS version)
- npm
- Visual Studio Code
- Expo Go (for testing on an Android device)

### Step 1: Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/MediResQ.git
```

Replace `YOUR-USERNAME` with your GitHub username.

### Step 2: Navigate to the mobile application

```bash
cd MediResQ/mobile-app
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the Expo development server

```bash
npx expo start
```

### Step 5: Run the application

- **Android:** Scan the QR code using Expo Go.
- **Android Emulator:** Press `a` in the terminal.
- **Web:** Press `w` if web support is configured.

Make sure your phone and computer are connected to the same Wi-Fi network when using Expo Go.

---

## 5. How to Operate the System

### A. User Portal

1. Open the application.
2. Enter the User Portal.
3. Log in or proceed using the available demo flow.
4. Explore the user dashboard.
5. Use the SOS button to initiate an emergency request.
6. Confirm the SOS request.
7. The request is shared with the Ambulance Portal through the application's shared state.

### B. Ambulance Portal

1. Enter the Ambulance Portal.
2. Log in using the available demo flow.
3. Set ambulance availability to online.
4. Wait for an incoming emergency request.
5. Review the request details.
6. Accept or decline the request.
7. After accepting, open the active trip.
8. Update the trip stages as the ambulance progresses.
9. Complete the trip.

### C. Hospital Portal

1. Enter the Hospital Portal.
2. Log in using the available demo flow.
3. Explore the hospital dashboard.
4. View and update bed availability.
5. Review incoming hospital requests.
6. Manage patient records and their statuses.
7. Access hospital profile and settings.

---

## 6. SOS Demonstration Workflow

The following workflow demonstrates the interaction between the User and Ambulance Portals:

```text
User Portal
    |
    v
Press SOS Button
    |
    v
Confirm Emergency Request
    |
    v
Shared Application State
    |
    v
Ambulance Portal
    |
    v
Incoming Request Appears
    |
    v
Accept Request
    |
    v
Active Ambulance Trip
    |
    v
Update Trip Stages
    |
    v
Complete Trip
```

---

## 7. Important Notes

- This project currently uses demonstration data and local application state.
- The SOS workflow uses React Context API to share request information between portals within the same running application.
- A live ambulance dispatch service, GPS tracking, backend authentication, and real hospital integration are not implied by the current demonstration.
- Do not use the demonstration application for real medical emergencies.

---

## 8. Future Scope

- Backend integration and database management.
- Real-time GPS location tracking.
- Live ambulance tracking.
- Secure user and hospital authentication.
- Real-time notifications.
- Hospital and ambulance network integration.
- Emergency response analytics.

---

## 9. Project Information

**Project:** MediResQ  
**Event:** TECH4SOCIETY 2026  
**Platform:** React Native / Expo  
**Project Type:** Emergency Medical Response System

---

*Developed as a technology-driven solution to improve emergency response coordination.*
