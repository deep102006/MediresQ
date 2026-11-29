// Institutional profile defaults bound strictly to the authenticated demo hospital context.
// Persisted inside the shared HospitalDataContext store (demo-only localStorage persistence).
// Does not fabricate verification documents or replace hospital registration / Developer Console review.

import { DEMO_HOSPITAL_ACCOUNT, getDemoHospitalSession } from '../../../auth/services/demoHospitalAuth.js';
import { REGISTRATION_STATUSES } from '../../../auth/services/hospitalRegistrationService.js';
import { currentHospitalUser } from '../../../../../data/hospitalMock.js';

export const HOSPITAL_TYPES = [
  'Multispeciality Hospital',
  'General Hospital',
  'Trauma & Emergency Centre',
  'Specialty Care Hospital',
  'Teaching / Medical College Hospital',
  'Community Health Centre',
];

export const VERIFICATION_STATUSES = Object.values(REGISTRATION_STATUSES);

export function buildInitialHospitalProfile() {
  const session = getDemoHospitalSession();
  const activeHospitalId = session?.hospitalId || DEMO_HOSPITAL_ACCOUNT.hospitalId;
  const activeHospitalName = session?.hospitalName || DEMO_HOSPITAL_ACCOUNT.hospitalName;
  const activeEmail = session?.email || DEMO_HOSPITAL_ACCOUNT.email;
  const activeRole = session?.role || DEMO_HOSPITAL_ACCOUNT.role;
  const activeStatus = session?.accountStatus || DEMO_HOSPITAL_ACCOUNT.accountStatus;

  return {
    hospitalId: activeHospitalId,
    name: activeHospitalName,
    hospitalType: 'Multispeciality Hospital',
    licenseNumber: 'WB-CLIN-2014-089412',
    establishedYear: '2014',
    address: '142 EM Bypass, Salt Lake Sector III',
    city: 'Kolkata',
    state: 'West Bengal',
    pinCode: '700106',
    country: 'India',
    officialEmail: activeEmail,
    contactNumber: '+91 33 4021 8800',
    website: '',
    logoDataUrl: null,
    facilitiesAndSpecialties: {
      departments: [
        'Emergency Medicine',
        'Cardiology',
        'Orthopaedics',
        'Neurology',
        'General Medicine',
      ],
      specialties: [
        '24/7 Trauma & Resuscitation',
        'Acute Cardiac Stabilization',
        'Stroke Intake Coordination',
        'Respiratory Distress Care',
      ],
      emergencyServices: [
        '24/7 Emergency Intake Desk',
        'ALS & BLS Ambulance Fleet',
        'Dedicated Resuscitation & Acute Care Bays',
        'Pre-Arrival Ambulance Handover Protocol',
      ],
      facilities: [
        'Central Oxygen Pipeline',
        'Multi-Parameter Bedside Monitors',
        'Negative-Pressure Isolation Bay',
        'Tiered Inpatient Rooms (Premium / Elite / Normal / General)',
      ],
      operatingHours: '24 Hours · 7 Days a Week (Emergency & Inpatient Operations)',
      serviceDescription:
        'City Care Multispeciality Hospital coordinates incoming ambulance requests, emergency treatment bays, inpatient admissions, and hospital capacity through MediResQ.',
    },
    administrator: {
      name: currentHospitalUser.name,
      designation: 'Medical Superintendent & Hospital Administrator',
      officialEmail: activeEmail,
      contactNumber: '+91 98300 41200',
      role: activeRole,
    },
    verification: {
      status: activeStatus,
      submittedAt: '12 Nov 2026 (Demo Record)',
      reviewSummary:
        'Demonstration hospital account approved for MediResQ Hospital Portal coordination.',
      additionalInfoRequired: null,
      // Never fabricate official verification documents in demo mode
      documents: [],
    },
    updatedAt: null,
  };
}
