/**
 * Hospital Registration & Verification Lifecycle Service Interface.
 *
 * Supports the hospital onboarding lifecycle:
 * Pending Verification -> Under Review -> Approved / Additional Information Required / Rejected.
 *
 * Structured so future Developer Console Hospital Verification can consume
 * the exact same registration schema once a backend is connected.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export const REGISTRATION_STATUSES = {
  PENDING: 'Pending Verification',
  UNDER_REVIEW: 'Under Review',
  INFO_REQUIRED: 'Additional Information Required',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

/**
 * Build a clean, backend-ready registration payload from wizard state.
 * @param {object} form
 * @param {object} documents
 */
export function buildRegistrationPayload(form, documents) {
  return {
    hospital: {
      name: form.hospitalName.trim(),
      type: form.hospitalType,
      otherType: form.hospitalType === 'Other' ? form.otherHospitalType.trim() : '',
      yearEstablished: Number(form.yearEstablished),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
      country: form.country.trim(),
      contactNumber: form.hospitalContact.trim(),
      officialEmail: form.hospitalEmail.trim().toLowerCase(),
      coordinates:
        form.latitude.trim() || form.longitude.trim()
          ? { lat: form.latitude.trim(), lng: form.longitude.trim() }
          : null,
    },
    administrator: {
      fullName: form.adminName.trim(),
      designation: form.adminDesignation.trim(),
      officialEmail: form.adminEmail.trim().toLowerCase(),
      mobileNumber: form.adminMobile.trim(),
      // Password is transmitted only over HTTPS to backend auth service during registration
      password: form.password,
    },
    facilitiesAndCapacity: {
      beds: {
        total: Number(form.totalBeds) || 0,
        general: Number(form.generalBeds) || 0,
        private: Number(form.privateBeds) || 0,
        emergencyRoom: Number(form.erBeds) || 0,
        icu: Number(form.icuBeds) || 0,
      },
      totalAmbulances: Number(form.totalAmbulances) || 0,
      departments: form.departments,
      otherDepartment: form.otherDepartment.trim(),
      facilities: form.facilities,
      additionalFacilities: form.additionalFacilities.trim(),
    },
    verification: {
      licenseNumber: form.licenseNumber.trim(),
      documents: Object.entries(documents)
        .filter(([, file]) => Boolean(file))
        .map(([key, file]) => ({
          documentType: key,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        })),
      declarations: {
        accurateInfo: Boolean(form.confirmAccurate),
        authorizedRepresentative: Boolean(form.confirmAuthorized),
        termsAccepted: Boolean(form.confirmTerms),
      },
      initialStatus: REGISTRATION_STATUSES.PENDING,
    },
    submittedAt: new Date().toISOString(),
  };
}

/**
 * Submit a hospital registration application to the backend service.
 * Never auto-approves a hospital.
 */
export async function submitHospitalRegistration(payload) {
  if (!API_BASE) {
    return {
      ok: false,
      code: 'BACKEND_NOT_CONNECTED',
      message:
        'Registration backend service is not connected yet. Your form and document selections have been validated locally, but cannot be persisted or reviewed until the backend API and document storage are connected.',
    };
  }

  try {
    const response = await fetch(`${API_BASE}/api/hospital/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'SUBMISSION_FAILED',
        message: data.message || 'Unable to submit hospital registration.',
      };
    }

    return {
      ok: true,
      code: 'SUBMITTED',
      referenceNumber: data.referenceNumber || null,
      status: data.status || REGISTRATION_STATUSES.PENDING,
      submittedAt: data.submittedAt || new Date().toISOString(),
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach registration server.',
    };
  }
}

/**
 * Retrieve registration verification status by reference number.
 * @param {string} referenceNumber
 */
export async function getRegistrationStatus(referenceNumber) {
  if (!API_BASE) {
    return {
      ok: false,
      code: 'BACKEND_NOT_CONNECTED',
      message: 'Live registration status lookup requires a connected backend service.',
    };
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/hospital/registrations/${encodeURIComponent(referenceNumber)}/status`,
      { credentials: 'include' }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'STATUS_NOT_FOUND',
        message: data.message || 'Could not retrieve registration status.',
      };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', message: 'Unable to reach status service.' };
  }
}

/**
 * Submit corrections or replacement documents when status is "Additional Information Required".
 */
export async function updateHospitalRegistration(referenceNumber, updates) {
  if (!API_BASE) {
    return {
      ok: false,
      code: 'BACKEND_NOT_CONNECTED',
      message:
        'Correction submission requires a connected backend registration and storage service.',
    };
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/hospital/registrations/${encodeURIComponent(referenceNumber)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updates),
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        code: data.code || 'UPDATE_FAILED',
        message: data.message || 'Could not submit registration updates.',
      };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', message: 'Unable to reach registration server.' };
  }
}
