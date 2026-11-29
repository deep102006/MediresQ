import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import ModulePlaceholder from './components/layout/ModulePlaceholder.jsx';
import RequireRole from './routes/RequireRole.jsx';
import PortalAuthPlaceholder from './pages/PortalAuthPlaceholder.jsx';
import NotFound from './pages/NotFound.jsx';
import HospitalOverview from './modules/hospital/pages/HospitalOverview.jsx';
import IncomingRequests from './modules/hospital/pages/IncomingRequests.jsx';
import ActiveEmergencies from './modules/hospital/pages/ActiveEmergencies.jsx';
import Ambulances from './modules/hospital/modules/ambulances/pages/Ambulances.jsx';
import LiveTracking from './modules/hospital/pages/LiveTracking.jsx';
import PatientsAdmissions from './modules/hospital/modules/patients/pages/PatientsAdmissions.jsx';
import RoomsBeds from './modules/hospital/modules/beds/pages/RoomsBeds.jsx';
import EmergencyRoom from './modules/hospital/modules/emergency-room/pages/EmergencyRoom.jsx';
import BillingPayments from './modules/hospital/modules/billing/pages/BillingPayments.jsx';
import RequestHistory from './modules/hospital/modules/history/pages/RequestHistory.jsx';
import ReportsAnalytics from './modules/hospital/modules/reports/pages/ReportsAnalytics.jsx';
import HospitalProfile from './modules/hospital/modules/profile/pages/HospitalProfile.jsx';
import HospitalSignIn from './modules/hospital/auth/pages/HospitalSignIn.jsx';
import HospitalSignUp from './modules/hospital/auth/pages/HospitalSignUp.jsx';
import RegistrationStatus from './modules/hospital/auth/pages/RegistrationStatus.jsx';
import { HospitalEmergencyProvider } from './modules/hospital/context/HospitalEmergencyContext.jsx';
import { HospitalDataProvider } from './modules/hospital/context/HospitalDataContext.jsx';
import { hospitalModules } from './modules/hospital/modules.js';
import { hospitalNav } from './config/navigation.js';
import { currentHospitalUser } from './data/hospitalMock.js';

export default function App() {
  return (
    <Routes>
      {/* Single-portal entry: open directly into Hospital Portal Authentication */}
      <Route path="/" element={<Navigate to="/hospital/auth" replace />} />

      {/* Hospital Portal Authentication Routes */}
      <Route path="/hospital/auth" element={<PortalAuthPlaceholder />} />
      <Route path="/hospital/auth/sign-in" element={<HospitalSignIn />} />
      <Route path="/hospital/auth/sign-up" element={<HospitalSignUp />} />
      <Route path="/hospital/auth/registration-status" element={<RegistrationStatus />} />

      {/* Hospital Administration Dashboard */}
      <Route element={<RequireRole role="hospital_admin" />}>
        <Route
          path="/hospital"
          element={
            <HospitalEmergencyProvider>
              <HospitalDataProvider>
                <AppShell
                  section="hospital"
                  title="Hospital Administration"
                  nav={hospitalNav}
                  user={currentHospitalUser}
                  searchPlaceholder="Search patients, requests, beds…"
                />
              </HospitalDataProvider>
            </HospitalEmergencyProvider>
          }
        >
          <Route index element={<HospitalOverview />} />
          <Route path="requests" element={<IncomingRequests />} />
          <Route path="active" element={<ActiveEmergencies />} />
          <Route path="ambulances" element={<Ambulances />} />
          <Route path="tracking" element={<LiveTracking />} />
          <Route path="patients" element={<PatientsAdmissions />} />
          <Route path="beds" element={<RoomsBeds />} />
          <Route path="emergency-room" element={<EmergencyRoom />} />
          <Route path="billing" element={<BillingPayments />} />
          <Route path="history" element={<RequestHistory />} />
          <Route path="reports" element={<ReportsAnalytics />} />
          <Route path="profile" element={<HospitalProfile />} />
          {hospitalModules
            .filter(
              (m) =>
                m.path !== 'requests' &&
                m.path !== 'active' &&
                m.path !== 'ambulances' &&
                m.path !== 'tracking' &&
                m.path !== 'patients' &&
                m.path !== 'beds' &&
                m.path !== 'emergency-room' &&
                m.path !== 'billing' &&
                m.path !== 'history' &&
                m.path !== 'reports' &&
                m.path !== 'profile'
            )
            .map((m) => (
              <Route key={m.path} path={m.path} element={<ModulePlaceholder {...m} />} />
            ))}
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
