/**
 * Hospital Authentication Service Interface.
 *
 * Separates authentication logic from UI components so a real backend
 * (e.g., Firebase Auth + Firestore role/approval checks, or REST API)
 * can be plugged in without rewriting page components.
 *
 * When no backend API is configured, delegates strictly to the separate
 * demoHospitalAuth module for the single predefined demonstration account only.
 */

import {
  authenticateDemoHospital,
  clearDemoHospitalSession,
} from './demoHospitalAuth.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Authenticate a hospital administrator.
 * @param {{ email: string, password: string, rememberMe?: boolean }} credentials
 * @returns {Promise<{ ok: boolean, code: string, message: string, isDemo?: boolean, session?: object }>}
 */
export async function signInHospital({ email, password, rememberMe = false }) {
  if (!API_BASE) {
    // Frontend demonstration mode: validate strictly against the single predefined demo account
    const demoResult = authenticateDemoHospital({ email, password });
    return {
      ok: demoResult.ok,
      isDemo: Boolean(demoResult.isDemo),
      code: demoResult.code,
      message: demoResult.message,
      session: demoResult.session,
    };
  }

  try {
    const response = await fetch(`${API_BASE}/api/hospital/auth/sign-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password, rememberMe }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'AUTH_FAILED',
        message: data.message || 'Unable to verify credentials. Please check your email and password.',
      };
    }

    if (data.hospitalStatus && data.hospitalStatus !== 'Approved') {
      return {
        ok: false,
        code: 'HOSPITAL_NOT_APPROVED',
        message: `Your hospital account status is currently "${data.hospitalStatus}". Dashboard access is enabled only after platform approval.`,
      };
    }

    return {
      ok: true,
      code: 'AUTHENTICATED',
      message: 'Signed in successfully.',
      session: data,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the authentication server. Please try again shortly.',
    };
  }
}

/**
 * End the current hospital administrator session.
 */
export async function signOutHospital() {
  clearDemoHospitalSession();

  if (!API_BASE) {
    return {
      ok: true,
      code: 'DEMO_SIGNED_OUT',
      message: 'Demonstration session cleared.',
    };
  }

  try {
    await fetch(`${API_BASE}/api/hospital/auth/sign-out`, {
      method: 'POST',
      credentials: 'include',
    });
    return { ok: true, code: 'SIGNED_OUT', message: 'Signed out.' };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', message: 'Could not reach sign-out endpoint.' };
  }
}

/**
 * Request a password recovery email for a registered hospital administrator.
 * @param {{ email: string }} params
 */
export async function requestPasswordRecovery({ email }) {
  if (!API_BASE) {
    return {
      ok: false,
      code: 'BACKEND_NOT_CONNECTED',
      message:
        'Password recovery requires a connected authentication backend to send verified reset links.',
    };
  }

  try {
    const response = await fetch(`${API_BASE}/api/hospital/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'RECOVERY_FAILED',
        message: data.message || 'Unable to process password recovery request.',
      };
    }

    return {
      ok: true,
      code: 'RECOVERY_SENT',
      message: 'If this email is registered, password recovery instructions have been sent.',
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the password recovery service.',
    };
  }
}
