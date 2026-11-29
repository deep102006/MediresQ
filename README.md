# MediResQ

**An emergency healthcare coordination platform**

MediResQ is a healthcare coordination project designed to bring
patients, hospitals, and ambulance services into one connected
experience. The project aims to make emergency coordination easier by
providing interfaces for discovering hospitals, viewing bed
availability, raising emergency requests, and managing hospital and
ambulance operations.

> **Project status:** Frontend prototype. The mobile and web
> applications currently contain frontend workflows and
> demonstration/mock data. Backend services and live data integration
> are planned as a later development step.

------------------------------------------------------------------------

## Project Applications

This repository contains two separate applications:

  Application          Folder          Technology
  -------------------- --------------- --------------------------------
  Mobile application   `mobile-app/`   React Native, Expo, TypeScript
  Web application      `web-app/`      React, Vite, JavaScript

## Key Features

### Mobile application

The mobile application includes interfaces and workflows for: - User
entry and login screens - Exploring hospitals and viewing hospital bed
information - Hospital-facing dashboard and patient/request screens -
Ambulance-facing dashboard, trip, request, history, and profile
screens - User profile and activity screens

### Web application

The web application includes a hospital management dashboard prototype
with: - Hospital sign-in and registration interfaces - Hospital overview
and emergency request management - Room and bed management, including
emergency-bed views - Patient and admission management - Ambulance and
driver management - Emergency-room management - Live ambulance tracking
interface - Billing, payment, request history, reports, and analytics
interfaces - Theme switching and reusable dashboard components

Some screens use mock/demo data and are intended to demonstrate the
frontend experience.

------------------------------------------------------------------------

## Repository Structure

``` text
MediResQ/
├── mobile-app/       # React Native / Expo mobile application
├── web-app/          # React / Vite web application
├── .gitignore
└── README.md
```

Each application has its own `package.json` and must be installed and
started from its own directory.

------------------------------------------------------------------------

## Getting Started

### Prerequisites

Install the following before running the project: -
[Node.js](https://nodejs.org/) (LTS version recommended) - npm (included
with Node.js) - For mobile development: [Expo
Go](https://expo.dev/client) on a compatible phone, or an Android
emulator

Check your installations:

``` bash
node -v
npm -v
```

### 1. Run the web application

Open a terminal in the repository root and run:

``` bash
cd web-app
npm install
npm run dev
```

Vite will print a local development URL in the terminal (commonly
`http://localhost:5173/`). Open that URL in your browser.

### 2. Run the mobile application

Open a **new terminal** in the repository root and run:

``` bash
cd mobile-app
npm install
npx expo start
```

Follow the Expo instructions shown in the terminal. You can scan the QR
code using Expo Go, or run the app using an available emulator.

> If you are already inside `web-app`, return to the repository root
> before entering `mobile-app`:
>
> ``` bash
> cd ..
> cd mobile-app
> ```

------------------------------------------------------------------------

## Development Notes

-   Install dependencies separately in `mobile-app/` and `web-app/`.
-   Do not run `npm install` from the repository root; there is no
    root-level `package.json`.
-   `node_modules/`, build output, Expo-generated files, and environment
    files are excluded through Git ignore rules.
-   The current project is focused on frontend development. Do not
    assume that demo data or prototype authentication represents a
    production backend or live hospital integration.

## Team and Contributions

MediResQ is being developed as a collaborative academic project. The
mobile and web applications are maintained as separate frontend
codebases within this repository.

*Add team member names, roles, institution, and project-guide details
here if required for your evaluation submission.*

------------------------------------------------------------------------

## Future Scope

Potential next development steps include: - Backend and database
integration - Secure authentication and role-based access - Live
hospital, bed, and emergency availability data - Real-time ambulance
location and trip updates - Integration testing across the mobile and
web applications

------------------------------------------------------------------------

## Repository

Source code: <https://github.com/deep102006/MediresQ>

------------------------------------------------------------------------

*Built as part of an academic project.*
