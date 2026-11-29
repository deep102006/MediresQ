# MediResQ

**An emergency healthcare coordination platform**

MediResQ is an academic project that brings patients, hospitals, and ambulance services into one connected experience. It aims to make emergency coordination easier through interfaces for exploring hospitals, viewing bed information, raising emergency requests, and managing hospital and ambulance workflows.

> **Project status:** Frontend prototype. The mobile and web applications currently demonstrate frontend workflows. Some screens use mock/demo data; backend services and live-data integration are future development work.

## Quick start — Web application (Windows)

**The easiest way to run the web app is to double-click `RUN-WEB-APP.bat` in this repository's main folder.**

The launcher automatically:
1. Checks that Node.js and npm are installed.
2. Enters the `web-app` folder.
3. Installs dependencies if they are not already installed.
4. Starts the Vite development server.

When the server starts, open the local URL printed in the terminal (usually `http://localhost:5173/`) in a browser.

**Prerequisite:** Install the [Node.js LTS version](https://nodejs.org/) before running the launcher. Keep the launcher window open while using the app.

### Run manually (Windows, macOS, or Linux)

From the repository's main folder:

```bash
cd web-app
npm install
npm run dev
```

Then open the local URL shown in the terminal.

## Project applications

This repository contains two separate frontend applications:

| Application | Folder | Technology |
|---|---|---|
| Mobile application | `mobile-app/` | React Native, Expo, TypeScript |
| Web application | `web-app/` | React, Vite, JavaScript |

Each application has its own `package.json`. Run package commands from the corresponding application folder, not from the repository root.

## Key features

### Mobile application
- User entry and login screens
- Hospital exploration and hospital-bed information
- Hospital-facing dashboard, patient, and request screens
- Ambulance-facing dashboard, trip, request, history, and profile screens
- User profile and activity screens

### Web application
- Hospital sign-in and registration interfaces
- Hospital overview and emergency request management
- Room and bed management, including emergency-bed views
- Patient and admission management
- Ambulance and driver management
- Emergency-room management
- Live ambulance tracking interface
- Billing, payment, request history, reports, and analytics interfaces
- Theme switching and reusable dashboard components

Some features are represented by prototype screens and demonstration data; they should not be interpreted as live hospital or ambulance integrations.

## Run the mobile application

Install [Node.js](https://nodejs.org/) and the Expo Go app on a compatible phone, or prepare an Android emulator.

From the repository's main folder:

```bash
cd mobile-app
npm install
npx expo start
```

Follow the Expo instructions in the terminal to open the app on a device or emulator.

## Repository structure

```text
MediResQ/
├── mobile-app/          # React Native / Expo mobile application
├── web-app/             # React / Vite web application
├── RUN-WEB-APP.bat      # Windows one-click web-app launcher
├── .gitignore
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS version recommended)
- npm (included with Node.js)
- For mobile testing: [Expo Go](https://expo.dev/client) or an Android emulator

Check the installation:

```bash
node -v
npm -v
```

## Development notes

- Install dependencies separately in `mobile-app/` and `web-app/`.
- There is no root-level `package.json`; do not run `npm install` from the repository root.
- `node_modules/`, build output, Expo-generated files, and environment files are excluded by Git ignore rules.
- The current repository focuses on frontend development. Authentication, mock data, and prototype screens are not a substitute for production backend services or live integrations.

## Team and contributions

MediResQ is being developed as a collaborative academic project. The mobile and web applications are maintained as separate frontend codebases in this repository.

_Add team member names, roles, institution, and project-guide details here if required for the evaluation._

## Future scope

- Backend and database integration
- Secure authentication and role-based access
- Live hospital, bed, and emergency availability data
- Real-time ambulance location and trip updates
- Integration testing across mobile and web applications

## Source code

[GitHub repository — MediResQ](https://github.com/deep102006/MediresQ)

---

*Built as part of an academic project.*
