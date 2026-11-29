# MediResQ

**An emergency healthcare coordination platform**

MediResQ is a collaborative academic project designed to connect patients, hospitals, and ambulance services through a unified digital experience. It aims to simplify emergency coordination with interfaces for exploring hospitals, viewing bed information, raising emergency requests, and managing hospital and ambulance workflows.

> **Project status:** Frontend prototype. The mobile and web applications demonstrate frontend workflows. Some screens use mock/demo data. Backend services, live hospital data, and production integrations are future development work.

---

## Quick start

### Windows users — launch with one click

This repository includes two Windows launcher files in the main project folder:

| File | What it starts |
|---|---|
| `RUN-WEB-APP.bat` | Starts the web application |
| `RUN-MOBILE-APP.bat` | Starts the mobile application using Expo |

**Before running either launcher:**
1. Install [Node.js LTS](https://nodejs.org/). npm is included with Node.js.
2. Download and extract this repository ZIP.
3. Double-click the launcher for the application you want to run.
4. On first launch, the launcher installs that application's dependencies. This may take a few minutes.

For the mobile app, install [Expo Go](https://expo.dev/client) on a compatible phone, or use an Android emulator. When Expo starts, follow the terminal instructions and scan the QR code if prompted.

Keep the launcher terminal window open while using the application.

### Run the web app manually

From the repository's main folder:

```bash
cd web-app
npm install
npm run dev
```

Open the local URL printed by Vite in your browser (commonly `http://localhost:5173/`).

### Run the mobile app manually

From the repository's main folder:

```bash
cd mobile-app
npm install
npx expo start
```

Follow the Expo terminal instructions to open the app on a device or emulator.

> **Important:** Each application has its own `package.json`. Run commands from the corresponding application folder. There is no root-level `package.json`, so do not run `npm install` or `npx expo start` from the repository root.

---

## Project applications

| Application | Folder | Technology |
|---|---|---|
| Mobile application | `mobile-app/` | React Native, Expo, TypeScript |
| Web application | `web-app/` | React, Vite, JavaScript |

## Key features

### Mobile application

The mobile application includes interfaces and workflows for:
- User entry and login
- Exploring hospitals and viewing hospital bed information
- Hospital-facing dashboards, patient screens, and request screens
- Ambulance-facing dashboard, trip, request, history, and profile screens
- User profile and activity screens

### Web application

The web application includes a hospital management dashboard prototype with:
- Hospital sign-in and registration interfaces
- Hospital overview and emergency request management
- Room and bed management, including emergency-bed views
- Patient and admission management
- Ambulance and driver management
- Emergency-room management
- Live ambulance tracking interface
- Billing, payments, request history, reports, and analytics interfaces
- Theme switching and reusable dashboard components

Some screens use mock/demo data and are intended to demonstrate the frontend experience. They do not represent live hospital or ambulance integrations.

---

## Repository structure

```text
MediResQ/
├── README.md
├── RUN-WEB-APP.bat       # Windows launcher for the web app
├── RUN-MOBILE-APP.bat    # Windows launcher for the mobile app
├── .gitignore
├── mobile-app/           # React Native / Expo mobile application
└── web-app/              # React / Vite web application
```

## Prerequisites

- [Node.js LTS](https://nodejs.org/)
- npm (included with Node.js)
- For mobile testing: [Expo Go](https://expo.dev/client) or an Android emulator

Check Node.js and npm installation:

```bash
node -v
npm -v
```

## Development notes

- Install dependencies separately in `mobile-app/` and `web-app/`.
- The Windows `.bat` launchers automate folder navigation and startup. They install dependencies if the relevant `node_modules` folder is not present.
- The first launch requires an internet connection to download dependencies.
- Keep the terminal window open while the development server is running.
- `node_modules/`, build output, Expo-generated files, and environment files are excluded through Git ignore rules.
- The current repository focuses on frontend development. Prototype authentication and mock data are not substitutes for production backend services or live integrations.

## Team and contributions

MediResQ is being developed as a collaborative academic project. The mobile and web applications are maintained as separate frontend codebases within this repository.

_Add team member names, roles, institution, and project-guide details here if required for the evaluation._

## Future scope

Potential next development steps include:
- Backend and database integration
- Secure authentication and role-based access
- Live hospital, bed, and emergency availability data
- Real-time ambulance location and trip updates
- Integration testing across the mobile and web applications

## Source code

[GitHub repository — MediResQ](https://github.com/deep102006/MediresQ)

---

*Built as part of an academic project.*
