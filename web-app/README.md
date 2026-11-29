# MediResQ – Web Application (Stage 1: Foundation)

*Connecting Emergencies. Coordinating Care.* — TECH4SOCIETY 2026, HD-02

React + Vite + JavaScript + plain CSS + React Router. No TypeScript, no Tailwind.

## Run on Windows

1. Install **Node.js 18 or newer (LTS)** from https://nodejs.org (keep "Add to PATH" ticked).
2. Open a new **Command Prompt** or **PowerShell** and check:
   ```
   node -v
   npm -v
   ```
3. Unzip `mediresq-web.zip`, e.g. to `C:\Projects\mediresq-web`.
4. Go into the folder:
   ```
   cd C:\Projects\mediresq-web
   ```
5. Install dependencies (first time only):
   ```
   npm install
   ```
6. Start the development server:
   ```
   npm run dev
   ```
   The browser opens http://localhost:5173. Stop it with `Ctrl + C`.
7. Production build (output in `dist\`):
   ```
   npm run build
   npm run preview
   ```

In VS Code: File → Open Folder → `mediresq-web`, then Terminal → New Terminal and run the same commands.

## Routes

| Path | Interface |
|---|---|
| `/` | Workspace chooser |
| `/hospital` | Hospital Administration Dashboard (overview + 11 module pages) |
| `/console` | Developer / Platform Management Console (overview + 11 module pages) |

## Folder structure

```
src/
  main.jsx               App entry, loads global CSS
  App.jsx                All routes; two separate route trees
  components/
    layout/              AppShell, Sidebar, Topbar, PageHeader, ModulePlaceholder
    ui/                  Card, StatCard, StatusBadge, DataTable, CapacityBar, Icon
  config/
    navigation.js        Sidebar menus for each interface
    statusTones.js       Status label -> colour
  data/
    hospitalMock.js      Mock data (hospital)
    platformMock.js      Mock data (console)
  modules/
    hospital/            Hospital pages + list of upcoming modules
    developer/           Console pages + list of upcoming modules
  pages/                 PortalSelect, NotFound
  routes/RequireRole.jsx Access boundary per interface (allows all until Firebase Auth is added)
  styles/
    variables.css        Design tokens (colours, type, spacing)
    base.css, layout.css, components.css
```

## Adding a module later

1. Create the page in `src/modules/<hospital|developer>/pages/`.
2. Remove its entry from that folder's `modules.js` and add a `<Route>` for it in `App.jsx`.
3. The sidebar entry already exists in `src/config/navigation.js`.

## Not included yet (later stages)

Firebase Auth/Firestore, real role checks, live tracking, billing logic, workflows.
