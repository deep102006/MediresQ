/**
 * Dedicated Demonstration Hospital Authentication Module.
 *
 * Strictly separated from the future production backend authentication service.
 * Exclusively for frontend demonstrations and UI testing.
 *
 * Security rules:
 * - Never present demo authentication as production security.
 * - Never store passwords in localStorage or sessionStorage.
 * - Only accepts the single predefined approved demonstration account.
 * - Never grants access to newly registered or unapproved hospitals.
 */

const DEMO_SESSION_KEY = 'mediresq-demo-hospital-session';

export const DEMO_HOSPITAL_ACCOUNT = Object.freeze({
  hospitalId: 'HSP-DEMO-01',
  hospitalName: 'City Care Multispeciality Hospital',
  email: 'demo@mediresq.com',
  // Demonstration password for frontend testing only (never stored in browser storage)
  demoPasswordHint: 'Demo@123',
  role: 'Hospital Administrator',
  accountStatus: 'Approved',
});

/**
 * Validate credentials strictly against the single predefined demo account.
 * @param {{ email: string, password: string }} credentials
 */
export function authenticateDemoHospital({ email, password }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const isDemoEmail = normalizedEmail === DEMO_HOSPITAL_ACCOUNT.email;

  if (!isDemoEmail) {
    return {
      matchedDemoAccount: false,
      ok: false,
      code: 'NOT_DEMO_ACCOUNT',
      message:
        'Invalid credentials or authentication backend not connected. For frontend demonstration, use the predefined demo account (demo@mediresq.com).',
    };
  }

  if (password !== DEMO_HOSPITAL_ACCOUNT.demoPasswordHint) {
    return {
      matchedDemoAccount: true,
      ok: false,
      code: 'INVALID_DEMO_PASSWORD',
      message:
        'Incorrect password for the demonstration account. Click "Try Demo Account" to populate the demo credentials.',
    };
  }

  if (DEMO_HOSPITAL_ACCOUNT.accountStatus !== 'Approved') {
    return {
      matchedDemoAccount: true,
      ok: false,
      code: 'ACCOUNT_NOT_APPROVED',
      message: 'This hospital account is not approved for dashboard access.',
    };
  }

  // Create non-sensitive demo session record (no password stored)
  const session = {
    isDemoSession: true,
    hospitalId: DEMO_HOSPITAL_ACCOUNT.hospitalId,
    hospitalName: DEMO_HOSPITAL_ACCOUNT.hospitalName,
    email: DEMO_HOSPITAL_ACCOUNT.email,
    role: DEMO_HOSPITAL_ACCOUNT.role,
    accountStatus: DEMO_HOSPITAL_ACCOUNT.accountStatus,
    authenticatedAt: new Date().toISOString(),
  };

  try {
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage access errors
  }

  return {
    matchedDemoAccount: true,
    ok: true,
    isDemo: true,
    code: 'DEMO_AUTHENTICATED',
    message: 'Signed in with demonstration hospital account.',
    session,
  };
}

export function getDemoHospitalSession() {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDemoHospitalSession() {
  try {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Ignore storage access errors
  }
}
