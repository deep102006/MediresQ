import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../../../components/ui/Icon.jsx';
import ThemeToggle from '../../../../components/ui/ThemeToggle.jsx';
import RegistrationStepper from '../components/RegistrationStepper.jsx';
import DocumentUpload from '../components/DocumentUpload.jsx';
import {
  buildRegistrationPayload,
  submitHospitalRegistration,
  REGISTRATION_STATUSES,
} from '../services/hospitalRegistrationService.js';
import './HospitalSignUp.css';

const DRAFT_KEY = 'mediresq-hospital-registration-draft';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  { id: 'hospital', title: 'Hospital Information', shortTitle: 'Hospital' },
  { id: 'admin', title: 'Administrator Information', shortTitle: 'Admin' },
  { id: 'facilities', title: 'Facilities & Capacity', shortTitle: 'Capacity' },
  { id: 'documents', title: 'Verification Documents', shortTitle: 'Documents' },
  { id: 'review', title: 'Review & Submit', shortTitle: 'Review' },
];

const HOSPITAL_TYPES = [
  'General Hospital',
  'Multispeciality Hospital',
  'Specialty Hospital',
  'Clinic',
  'Other',
];

const DEPARTMENTS = [
  'Emergency Medicine',
  'Cardiology',
  'Neurology',
  'Orthopaedics',
  'General Medicine',
  'General Surgery',
  'Paediatrics',
  'Gynaecology',
  'Intensive Care',
  'Other',
];

const FACILITIES = [
  'Emergency Room',
  'ICU',
  'Operation Theatre',
  'Blood Bank',
  'Diagnostic Laboratory',
  'CT Scan',
  'MRI',
  'X-ray',
  'Ventilator Support',
  'Pharmacy',
];

const INITIAL_FORM = {
  // Step 1
  hospitalName: '',
  hospitalType: '',
  otherHospitalType: '',
  yearEstablished: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  country: 'India',
  hospitalContact: '',
  hospitalEmail: '',
  latitude: '',
  longitude: '',
  // Step 2 (passwords are NEVER persisted to localStorage)
  adminName: '',
  adminDesignation: '',
  adminEmail: '',
  adminMobile: '',
  password: '',
  confirmPassword: '',
  // Step 3
  totalBeds: '',
  generalBeds: '',
  privateBeds: '',
  erBeds: '',
  icuBeds: '',
  totalAmbulances: '',
  departments: [],
  otherDepartment: '',
  facilities: [],
  additionalFacilities: '',
  // Step 4
  licenseNumber: '',
  // Step 5
  confirmAccurate: false,
  confirmAuthorized: false,
  confirmTerms: false,
};

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return INITIAL_FORM;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_FORM,
      ...parsed,
      password: '',
      confirmPassword: '',
    };
  } catch {
    return INITIAL_FORM;
  }
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function HospitalSignUp() {
  const navigate = useNavigate();

  const [form, setForm] = useState(loadDraft);
  // Documents kept in React memory only (never stored in localStorage)
  const [documents, setDocuments] = useState({
    registrationCertificate: null,
    governmentLicense: null,
    accreditationCertificate: null,
    supportingDocuments: null,
  });
  const [docErrors, setDocErrors] = useState({});

  const [currentStep, setCurrentStep] = useState(0);
  const [maxReachedStep, setMaxReachedStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [draftFeedback, setDraftFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  const passwordChecks = useMemo(() => {
    const pw = form.password || '';
    return {
      minLength: pw.length >= 8,
      upper: /[A-Z]/.test(pw),
      lower: /[a-z]/.test(pw),
      number: /\d/.test(pw),
      special: /[^A-Za-z0-9]/.test(pw),
    };
  }, [form.password]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const toggleMulti = (field, item) => {
    setForm((prev) => {
      const exists = prev[field].includes(item);
      const next = exists ? prev[field].filter((v) => v !== item) : [...prev[field], item];
      return { ...prev, [field]: next };
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSaveDraft = () => {
    try {
      // Never persist passwords or document binaries in localStorage
      const safeDraft = { ...form };
      delete safeDraft.password;
      delete safeDraft.confirmPassword;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(safeDraft));
      setDraftFeedback(
        'Non-sensitive form progress saved locally (passwords and documents are never stored in browser storage).'
      );
    } catch {
      setDraftFeedback('Unable to save draft in browser storage.');
    }
  };

  const validateStep = (stepIndex) => {
    const next = {};

    if (stepIndex === 0) {
      if (!form.hospitalName.trim()) next.hospitalName = 'Official hospital name is required.';
      if (!form.hospitalType) next.hospitalType = 'Please select a hospital type.';
      if (form.hospitalType === 'Other' && !form.otherHospitalType.trim()) {
        next.otherHospitalType = 'Please specify the hospital type.';
      }
      const yr = Number(form.yearEstablished);
      const currentYear = new Date().getFullYear();
      if (!form.yearEstablished) {
        next.yearEstablished = 'Year established is required.';
      } else if (Number.isNaN(yr) || yr < 1800 || yr > currentYear) {
        next.yearEstablished = `Enter a valid year between 1800 and ${currentYear}.`;
      }
      if (!form.address.trim()) next.address = 'Full street address is required.';
      if (!form.city.trim()) next.city = 'City is required.';
      if (!form.state.trim()) next.state = 'State is required.';
      if (!form.pinCode.trim()) next.pinCode = 'PIN / postal code is required.';
      if (!form.country.trim()) next.country = 'Country is required.';
      if (!form.hospitalContact.trim()) next.hospitalContact = 'Hospital contact number is required.';
      if (!form.hospitalEmail.trim()) {
        next.hospitalEmail = 'Official hospital email is required.';
      } else if (!EMAIL_RE.test(form.hospitalEmail.trim())) {
        next.hospitalEmail = 'Enter a valid official email address.';
      }
    }

    if (stepIndex === 1) {
      if (!form.adminName.trim()) next.adminName = 'Administrator full name is required.';
      if (!form.adminDesignation.trim()) next.adminDesignation = 'Designation is required.';
      if (!form.adminEmail.trim()) {
        next.adminEmail = 'Administrator official email is required.';
      } else if (!EMAIL_RE.test(form.adminEmail.trim())) {
        next.adminEmail = 'Enter a valid official email address.';
      }
      if (!form.adminMobile.trim()) next.adminMobile = 'Mobile number is required.';

      const allPwValid = Object.values(passwordChecks).every(Boolean);
      if (!form.password) {
        next.password = 'Password is required.';
      } else if (!allPwValid) {
        next.password = 'Password must meet all listed security requirements.';
      }

      if (!form.confirmPassword) {
        next.confirmPassword = 'Please confirm your password.';
      } else if (form.confirmPassword !== form.password) {
        next.confirmPassword = 'Passwords do not match.';
      }
    }

    if (stepIndex === 2) {
      const total = Number(form.totalBeds);
      const general = Number(form.generalBeds || 0);
      const priv = Number(form.privateBeds || 0);
      const er = Number(form.erBeds || 0);
      const icu = Number(form.icuBeds || 0);
      const sum = general + priv + er + icu;

      if (!form.totalBeds || Number.isNaN(total) || total <= 0) {
        next.totalBeds = 'Enter total hospital beds (greater than 0).';
      }
      if (general < 0 || priv < 0 || er < 0 || icu < 0) {
        next.bedSum = 'Bed counts cannot be negative.';
      } else if (total > 0 && sum > total) {
        next.bedSum = `Category bed total (${sum}) cannot exceed Total Hospital Beds (${total}).`;
      }
      if (form.totalAmbulances === '' || Number(form.totalAmbulances) < 0) {
        next.totalAmbulances = 'Enter total ambulances operated (0 or more).';
      }
      if (form.departments.length === 0) {
        next.departments = 'Select at least one department or speciality.';
      }
      if (form.departments.includes('Other') && !form.otherDepartment.trim()) {
        next.otherDepartment = 'Please specify the other department.';
      }
    }

    if (stepIndex === 3) {
      if (!form.licenseNumber.trim()) {
        next.licenseNumber = 'Hospital registration / license number is required.';
      }
      if (!documents.registrationCertificate) {
        next.registrationCertificate = 'Hospital registration certificate is required.';
      }
      if (!documents.governmentLicense) {
        next.governmentLicense = 'Government-issued registration or licensing document is required.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    setDraftFeedback(null);
    if (!validateStep(currentStep)) return;
    const nextStep = Math.min(STEPS.length - 1, currentStep + 1);
    setCurrentStep(nextStep);
    setMaxReachedStep((prev) => Math.max(prev, nextStep));
  };

  const handleBack = () => {
    setDraftFeedback(null);
    setErrors({});
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const allDeclarationsChecked =
    form.confirmAccurate && form.confirmAuthorized && form.confirmTerms;

  const canSubmit =
    allDeclarationsChecked &&
    Boolean(form.licenseNumber.trim()) &&
    Boolean(documents.registrationCertificate) &&
    Boolean(documents.governmentLicense) &&
    !submitting;

  const handleSubmitRegistration = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitResult(null);

    const payload = buildRegistrationPayload(form, documents);
    const res = await submitHospitalRegistration(payload);
    setSubmitting(false);

    if (res.ok) {
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage errors
      }
      navigate('/hospital/auth/registration-status', {
        state: {
          hospitalName: payload.hospital.name,
          referenceNumber: res.referenceNumber,
          submittedAt: new Date(res.submittedAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          status: res.status || REGISTRATION_STATUSES.PENDING,
          backendSubmitted: true,
        },
      });
      return;
    }

    setSubmitResult({
      code: res.code,
      message: res.message,
    });
  };

  const handlePreviewStatusPage = () => {
    navigate('/hospital/auth/registration-status', {
      state: {
        hospitalName: form.hospitalName.trim() || 'Demo Hospital',
        referenceNumber: null,
        submittedAt: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: REGISTRATION_STATUSES.PENDING,
        backendSubmitted: false,
      },
    });
  };

  return (
    <div className="hauth-signup" data-section="hospital">
      <header className="hauth-header">
        <Link to="/" className="hauth-brand" aria-label="MediResQ Home">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div>
            <div className="hauth-brand__name">
              <span className="brand-medi">Medi</span>
              <span className="brand-res">Res</span>
              <span className="brand-q">Q</span>
            </div>
            <div className="hauth-brand__tag">Connecting Emergencies. Coordinating Care.</div>
          </div>
        </Link>

        <ThemeToggle showLabel />
      </header>

      <main className="hauth-main">
        <div className="hauth-top-row">
          <div>
            <h1 className="hauth-title">Register Your Hospital</h1>
            <p className="hauth-subtitle">
              Submit your hospital profile and verification documents for MediResQ platform review.
            </p>
          </div>
          <Link to="/hospital/auth" className="btn btn--secondary">
            <Icon name="chevronLeft" size={15} />
            <span>Back to Hospital Portal</span>
          </Link>
        </div>

        <div className="glass-surface ripple-card hauth-wizard-card">
          <RegistrationStepper
            steps={STEPS}
            currentStep={currentStep}
            maxReachedStep={maxReachedStep}
            onStepClick={(idx) => {
              setErrors({});
              setCurrentStep(idx);
            }}
          />

          {draftFeedback && (
            <div className="hauth-alert hauth-alert--success" role="status">
              {draftFeedback}
            </div>
          )}

          {/* ================= STEP 1: HOSPITAL INFORMATION ================= */}
          {currentStep === 0 && (
            <>
              <div className="hauth-step-head">
                <h2 className="hauth-step-title">Step 1 — Hospital Information</h2>
                <p className="hauth-step-desc">
                  Provide official registration, address, and contact details for your hospital.
                </p>
              </div>

              <div className="hauth-grid">
                <div className="hauth-field hauth-span-2">
                  <label htmlFor="reg-hospital-name" className="hauth-label">
                    Official Hospital Name <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-hospital-name"
                    type="text"
                    className={`hauth-input ${errors.hospitalName ? 'hauth-input--error' : ''}`}
                    value={form.hospitalName}
                    onChange={(e) => setField('hospitalName', e.target.value)}
                    placeholder="e.g. City Care Multispeciality Hospital"
                  />
                  {errors.hospitalName && (
                    <span className="hauth-field-error">{errors.hospitalName}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-hospital-type" className="hauth-label">
                    Hospital Type <span className="hauth-req">*</span>
                  </label>
                  <select
                    id="reg-hospital-type"
                    className={`hauth-select ${errors.hospitalType ? 'hauth-input--error' : ''}`}
                    value={form.hospitalType}
                    onChange={(e) => setField('hospitalType', e.target.value)}
                  >
                    <option value="">Select hospital type</option>
                    {HOSPITAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  {errors.hospitalType && (
                    <span className="hauth-field-error">{errors.hospitalType}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-year" className="hauth-label">
                    Year Established <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-year"
                    type="number"
                    min="1800"
                    max={new Date().getFullYear()}
                    className={`hauth-input ${errors.yearEstablished ? 'hauth-input--error' : ''}`}
                    value={form.yearEstablished}
                    onChange={(e) => setField('yearEstablished', e.target.value)}
                    placeholder="e.g. 2008"
                  />
                  {errors.yearEstablished && (
                    <span className="hauth-field-error">{errors.yearEstablished}</span>
                  )}
                </div>

                {form.hospitalType === 'Other' && (
                  <div className="hauth-field hauth-span-2">
                    <label htmlFor="reg-other-type" className="hauth-label">
                      Specify Hospital Type <span className="hauth-req">*</span>
                    </label>
                    <input
                      id="reg-other-type"
                      type="text"
                      className={`hauth-input ${
                        errors.otherHospitalType ? 'hauth-input--error' : ''
                      }`}
                      value={form.otherHospitalType}
                      onChange={(e) => setField('otherHospitalType', e.target.value)}
                      placeholder="Specify facility type"
                    />
                    {errors.otherHospitalType && (
                      <span className="hauth-field-error">{errors.otherHospitalType}</span>
                    )}
                  </div>
                )}

                <div className="hauth-field hauth-span-2">
                  <label htmlFor="reg-address" className="hauth-label">
                    Full Street Address <span className="hauth-req">*</span>
                  </label>
                  <textarea
                    id="reg-address"
                    className={`hauth-textarea ${errors.address ? 'hauth-input--error' : ''}`}
                    value={form.address}
                    onChange={(e) => setField('address', e.target.value)}
                    placeholder="Building name, street, landmark, locality"
                  />
                  {errors.address && <span className="hauth-field-error">{errors.address}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-city" className="hauth-label">
                    City <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-city"
                    type="text"
                    className={`hauth-input ${errors.city ? 'hauth-input--error' : ''}`}
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                  />
                  {errors.city && <span className="hauth-field-error">{errors.city}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-state" className="hauth-label">
                    State <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-state"
                    type="text"
                    className={`hauth-input ${errors.state ? 'hauth-input--error' : ''}`}
                    value={form.state}
                    onChange={(e) => setField('state', e.target.value)}
                  />
                  {errors.state && <span className="hauth-field-error">{errors.state}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-pin" className="hauth-label">
                    PIN Code <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-pin"
                    type="text"
                    className={`hauth-input ${errors.pinCode ? 'hauth-input--error' : ''}`}
                    value={form.pinCode}
                    onChange={(e) => setField('pinCode', e.target.value)}
                  />
                  {errors.pinCode && <span className="hauth-field-error">{errors.pinCode}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-country" className="hauth-label">
                    Country <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-country"
                    type="text"
                    className={`hauth-input ${errors.country ? 'hauth-input--error' : ''}`}
                    value={form.country}
                    onChange={(e) => setField('country', e.target.value)}
                  />
                  {errors.country && <span className="hauth-field-error">{errors.country}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-contact" className="hauth-label">
                    Hospital Contact Number <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-contact"
                    type="tel"
                    className={`hauth-input ${errors.hospitalContact ? 'hauth-input--error' : ''}`}
                    value={form.hospitalContact}
                    onChange={(e) => setField('hospitalContact', e.target.value)}
                    placeholder="+91 33 0000 0000"
                  />
                  {errors.hospitalContact && (
                    <span className="hauth-field-error">{errors.hospitalContact}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-email" className="hauth-label">
                    Official Hospital Email <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    className={`hauth-input ${errors.hospitalEmail ? 'hauth-input--error' : ''}`}
                    value={form.hospitalEmail}
                    onChange={(e) => setField('hospitalEmail', e.target.value)}
                    placeholder="contact@hospital.org"
                  />
                  {errors.hospitalEmail && (
                    <span className="hauth-field-error">{errors.hospitalEmail}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-lat" className="hauth-label">
                    Latitude <span className="hauth-opt">(Optional)</span>
                  </label>
                  <input
                    id="reg-lat"
                    type="text"
                    className="hauth-input"
                    value={form.latitude}
                    onChange={(e) => setField('latitude', e.target.value)}
                    placeholder="e.g. 22.5726"
                  />
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-lng" className="hauth-label">
                    Longitude <span className="hauth-opt">(Optional)</span>
                  </label>
                  <input
                    id="reg-lng"
                    type="text"
                    className="hauth-input"
                    value={form.longitude}
                    onChange={(e) => setField('longitude', e.target.value)}
                    placeholder="e.g. 88.3639"
                  />
                </div>
              </div>
            </>
          )}

          {/* ================= STEP 2: ADMINISTRATOR INFORMATION ================= */}
          {currentStep === 1 && (
            <>
              <div className="hauth-step-head">
                <h2 className="hauth-step-title">Step 2 — Administrator Information</h2>
                <p className="hauth-step-desc">
                  Create the primary hospital administrator account associated with this hospital.
                </p>
              </div>

              <div className="hauth-grid">
                <div className="hauth-field">
                  <label htmlFor="reg-admin-name" className="hauth-label">
                    Administrator Full Name <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-admin-name"
                    type="text"
                    className={`hauth-input ${errors.adminName ? 'hauth-input--error' : ''}`}
                    value={form.adminName}
                    onChange={(e) => setField('adminName', e.target.value)}
                    placeholder="e.g. Dr. Ananya Sen"
                  />
                  {errors.adminName && (
                    <span className="hauth-field-error">{errors.adminName}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-admin-desig" className="hauth-label">
                    Designation <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-admin-desig"
                    type="text"
                    className={`hauth-input ${errors.adminDesignation ? 'hauth-input--error' : ''}`}
                    value={form.adminDesignation}
                    onChange={(e) => setField('adminDesignation', e.target.value)}
                    placeholder="e.g. Medical Superintendent"
                  />
                  {errors.adminDesignation && (
                    <span className="hauth-field-error">{errors.adminDesignation}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-admin-email" className="hauth-label">
                    Official Email Address <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-admin-email"
                    type="email"
                    className={`hauth-input ${errors.adminEmail ? 'hauth-input--error' : ''}`}
                    value={form.adminEmail}
                    onChange={(e) => setField('adminEmail', e.target.value)}
                    placeholder="admin@hospital.org"
                  />
                  {errors.adminEmail && (
                    <span className="hauth-field-error">{errors.adminEmail}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-admin-mobile" className="hauth-label">
                    Mobile Number <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-admin-mobile"
                    type="tel"
                    className={`hauth-input ${errors.adminMobile ? 'hauth-input--error' : ''}`}
                    value={form.adminMobile}
                    onChange={(e) => setField('adminMobile', e.target.value)}
                    placeholder="+91 98000 00000"
                  />
                  {errors.adminMobile && (
                    <span className="hauth-field-error">{errors.adminMobile}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-password" className="hauth-label">
                    Password <span className="hauth-req">*</span>
                  </label>
                  <div className="hauth-input-wrap">
                    <input
                      id="reg-password"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`hauth-input hauth-input--pw ${
                        errors.password ? 'hauth-input--error' : ''
                      }`}
                      value={form.password}
                      onChange={(e) => setField('password', e.target.value)}
                      placeholder="Create a strong password"
                    />
                    <button
                      type="button"
                      className="hauth-pw-toggle"
                      onClick={() => setShowPw((p) => !p)}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                    >
                      <EyeIcon visible={showPw} />
                    </button>
                  </div>
                  {errors.password && <span className="hauth-field-error">{errors.password}</span>}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-confirm-password" className="hauth-label">
                    Confirm Password <span className="hauth-req">*</span>
                  </label>
                  <div className="hauth-input-wrap">
                    <input
                      id="reg-confirm-password"
                      type={showConfirmPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`hauth-input hauth-input--pw ${
                        errors.confirmPassword ? 'hauth-input--error' : ''
                      }`}
                      value={form.confirmPassword}
                      onChange={(e) => setField('confirmPassword', e.target.value)}
                      placeholder="Re-enter your password"
                    />
                    <button
                      type="button"
                      className="hauth-pw-toggle"
                      onClick={() => setShowConfirmPw((p) => !p)}
                      aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      <EyeIcon visible={showConfirmPw} />
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <span className="hauth-field-error">{errors.confirmPassword}</span>
                  )}
                </div>

                <div className="hauth-span-2">
                  <ul className="hauth-pw-rules" aria-label="Password requirements">
                    <li className={`hauth-pw-rule ${passwordChecks.minLength ? 'is-met' : ''}`}>
                      <Icon name="check" size={13} /> Minimum 8 characters
                    </li>
                    <li className={`hauth-pw-rule ${passwordChecks.upper ? 'is-met' : ''}`}>
                      <Icon name="check" size={13} /> At least one uppercase letter
                    </li>
                    <li className={`hauth-pw-rule ${passwordChecks.lower ? 'is-met' : ''}`}>
                      <Icon name="check" size={13} /> At least one lowercase letter
                    </li>
                    <li className={`hauth-pw-rule ${passwordChecks.number ? 'is-met' : ''}`}>
                      <Icon name="check" size={13} /> At least one number
                    </li>
                    <li className={`hauth-pw-rule ${passwordChecks.special ? 'is-met' : ''}`}>
                      <Icon name="check" size={13} /> At least one special character
                    </li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* ================= STEP 3: FACILITIES & CAPACITY ================= */}
          {currentStep === 2 && (
            <>
              <div className="hauth-step-head">
                <h2 className="hauth-step-title">Step 3 — Hospital Facilities &amp; Capacity</h2>
                <p className="hauth-step-desc">
                  Specify bed counts, ambulance fleet size, active departments, and clinical
                  facilities.
                </p>
              </div>

              <div className="hauth-grid hauth-grid--3">
                <div className="hauth-field">
                  <label htmlFor="reg-total-beds" className="hauth-label">
                    Total Hospital Beds <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-total-beds"
                    type="number"
                    min="1"
                    className={`hauth-input ${errors.totalBeds ? 'hauth-input--error' : ''}`}
                    value={form.totalBeds}
                    onChange={(e) => setField('totalBeds', e.target.value)}
                  />
                  {errors.totalBeds && (
                    <span className="hauth-field-error">{errors.totalBeds}</span>
                  )}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-general-beds" className="hauth-label">
                    General Beds
                  </label>
                  <input
                    id="reg-general-beds"
                    type="number"
                    min="0"
                    className="hauth-input"
                    value={form.generalBeds}
                    onChange={(e) => setField('generalBeds', e.target.value)}
                  />
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-private-beds" className="hauth-label">
                    Private Beds
                  </label>
                  <input
                    id="reg-private-beds"
                    type="number"
                    min="0"
                    className="hauth-input"
                    value={form.privateBeds}
                    onChange={(e) => setField('privateBeds', e.target.value)}
                  />
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-er-beds" className="hauth-label">
                    Emergency Room Beds
                  </label>
                  <input
                    id="reg-er-beds"
                    type="number"
                    min="0"
                    className="hauth-input"
                    value={form.erBeds}
                    onChange={(e) => setField('erBeds', e.target.value)}
                  />
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-icu-beds" className="hauth-label">
                    ICU Beds
                  </label>
                  <input
                    id="reg-icu-beds"
                    type="number"
                    min="0"
                    className="hauth-input"
                    value={form.icuBeds}
                    onChange={(e) => setField('icuBeds', e.target.value)}
                  />
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-ambulances" className="hauth-label">
                    Total Ambulances Operated <span className="hauth-req">*</span>
                  </label>
                  <input
                    id="reg-ambulances"
                    type="number"
                    min="0"
                    className={`hauth-input ${errors.totalAmbulances ? 'hauth-input--error' : ''}`}
                    value={form.totalAmbulances}
                    onChange={(e) => setField('totalAmbulances', e.target.value)}
                  />
                  {errors.totalAmbulances && (
                    <span className="hauth-field-error">{errors.totalAmbulances}</span>
                  )}
                </div>
              </div>

              {errors.bedSum && (
                <span className="hauth-field-error" role="alert">
                  {errors.bedSum}
                </span>
              )}

              <div className="hauth-section-block">
                <div className="hauth-section-title">
                  Departments &amp; Specialities <span className="hauth-req">*</span>
                </div>
                <div className="hauth-chip-grid" role="group" aria-label="Departments">
                  {DEPARTMENTS.map((dept) => {
                    const selected = form.departments.includes(dept);
                    return (
                      <button
                        key={dept}
                        type="button"
                        aria-pressed={selected}
                        className={`hauth-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleMulti('departments', dept)}
                      >
                        {selected && <Icon name="check" size={12} />}
                        <span>{dept}</span>
                      </button>
                    );
                  })}
                </div>
                {errors.departments && (
                  <span className="hauth-field-error">{errors.departments}</span>
                )}
                {form.departments.includes('Other') && (
                  <div className="hauth-field">
                    <label htmlFor="reg-other-dept" className="hauth-label">
                      Specify Other Department(s) <span className="hauth-req">*</span>
                    </label>
                    <input
                      id="reg-other-dept"
                      type="text"
                      className={`hauth-input ${errors.otherDepartment ? 'hauth-input--error' : ''}`}
                      value={form.otherDepartment}
                      onChange={(e) => setField('otherDepartment', e.target.value)}
                      placeholder="e.g. Oncology, Nephrology"
                    />
                    {errors.otherDepartment && (
                      <span className="hauth-field-error">{errors.otherDepartment}</span>
                    )}
                  </div>
                )}
              </div>

              <div className="hauth-section-block">
                <div className="hauth-section-title">Available Facilities</div>
                <div className="hauth-chip-grid" role="group" aria-label="Facilities">
                  {FACILITIES.map((fac) => {
                    const selected = form.facilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        type="button"
                        aria-pressed={selected}
                        className={`hauth-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleMulti('facilities', fac)}
                      >
                        {selected && <Icon name="check" size={12} />}
                        <span>{fac}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="hauth-field">
                  <label htmlFor="reg-extra-fac" className="hauth-label">
                    Additional Facilities <span className="hauth-opt">(Optional)</span>
                  </label>
                  <input
                    id="reg-extra-fac"
                    type="text"
                    className="hauth-input"
                    value={form.additionalFacilities}
                    onChange={(e) => setField('additionalFacilities', e.target.value)}
                    placeholder="e.g. Cath Lab, Dialysis Unit, Burn Ward"
                  />
                </div>
              </div>
            </>
          )}

          {/* ================= STEP 4: VERIFICATION DOCUMENTS ================= */}
          {currentStep === 3 && (
            <>
              <div className="hauth-step-head">
                <h2 className="hauth-step-title">Step 4 — Verification Documents</h2>
                <p className="hauth-step-desc">
                  Provide your official license number and supporting registration documents for
                  platform verification.
                </p>
              </div>

              <div className="hauth-field">
                <label htmlFor="reg-license-num" className="hauth-label">
                  Hospital Registration / License Number <span className="hauth-req">*</span>
                </label>
                <input
                  id="reg-license-num"
                  type="text"
                  className={`hauth-input ${errors.licenseNumber ? 'hauth-input--error' : ''}`}
                  value={form.licenseNumber}
                  onChange={(e) => setField('licenseNumber', e.target.value)}
                  placeholder="e.g. WB-CE-2024-009481"
                />
                {errors.licenseNumber && (
                  <span className="hauth-field-error">{errors.licenseNumber}</span>
                )}
              </div>

              <DocumentUpload
                label="Hospital Registration Certificate"
                description="Official certificate issued by the state or municipal health authority."
                required
                file={documents.registrationCertificate}
                error={docErrors.registrationCertificate || errors.registrationCertificate}
                onSelectFile={(file, err) => {
                  setDocuments((prev) => ({ ...prev, registrationCertificate: file }));
                  setDocErrors((prev) => ({ ...prev, registrationCertificate: err }));
                  if (file && errors.registrationCertificate) {
                    setErrors((prev) => ({ ...prev, registrationCertificate: '' }));
                  }
                }}
                onRemoveFile={() => {
                  setDocuments((prev) => ({ ...prev, registrationCertificate: null }));
                  setDocErrors((prev) => ({ ...prev, registrationCertificate: null }));
                }}
              />

              <DocumentUpload
                label="Government-Issued Hospital Licensing Document"
                description="Clinical Establishment Act license or equivalent government operating permit."
                required
                file={documents.governmentLicense}
                error={docErrors.governmentLicense || errors.governmentLicense}
                onSelectFile={(file, err) => {
                  setDocuments((prev) => ({ ...prev, governmentLicense: file }));
                  setDocErrors((prev) => ({ ...prev, governmentLicense: err }));
                  if (file && errors.governmentLicense) {
                    setErrors((prev) => ({ ...prev, governmentLicense: '' }));
                  }
                }}
                onRemoveFile={() => {
                  setDocuments((prev) => ({ ...prev, governmentLicense: null }));
                  setDocErrors((prev) => ({ ...prev, governmentLicense: null }));
                }}
              />

              <DocumentUpload
                label="Accreditation Certificate"
                description="NABH, NABL, ISO, or other clinical accreditation certificate, if applicable."
                file={documents.accreditationCertificate}
                error={docErrors.accreditationCertificate}
                onSelectFile={(file, err) => {
                  setDocuments((prev) => ({ ...prev, accreditationCertificate: file }));
                  setDocErrors((prev) => ({ ...prev, accreditationCertificate: err }));
                }}
                onRemoveFile={() => {
                  setDocuments((prev) => ({ ...prev, accreditationCertificate: null }));
                  setDocErrors((prev) => ({ ...prev, accreditationCertificate: null }));
                }}
              />

              <DocumentUpload
                label="Additional Supporting Documents"
                description="Any additional authorization letter or facility documentation."
                file={documents.supportingDocuments}
                error={docErrors.supportingDocuments}
                onSelectFile={(file, err) => {
                  setDocuments((prev) => ({ ...prev, supportingDocuments: file }));
                  setDocErrors((prev) => ({ ...prev, supportingDocuments: err }));
                }}
                onRemoveFile={() => {
                  setDocuments((prev) => ({ ...prev, supportingDocuments: null }));
                  setDocErrors((prev) => ({ ...prev, supportingDocuments: null }));
                }}
              />
            </>
          )}

          {/* ================= STEP 5: REVIEW & SUBMIT ================= */}
          {currentStep === 4 && (
            <>
              <div className="hauth-step-head">
                <h2 className="hauth-step-title">Step 5 — Review &amp; Submit</h2>
                <p className="hauth-step-desc">
                  Verify all entered details before submitting your registration for platform
                  verification.
                </p>
              </div>

              <div className="hauth-review-card">
                <div className="hauth-review-head">
                  <span className="hauth-review-title">1. Hospital Information</span>
                  <button type="button" className="btn btn--ghost" onClick={() => setCurrentStep(0)}>
                    Edit
                  </button>
                </div>
                <div className="hauth-review-grid">
                  <div>
                    <div className="hauth-review-label">Hospital Name</div>
                    <div className="hauth-review-val">{form.hospitalName}</div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Type &amp; Year</div>
                    <div className="hauth-review-val">
                      {form.hospitalType === 'Other' ? form.otherHospitalType : form.hospitalType} ·{' '}
                      Est. {form.yearEstablished}
                    </div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Address</div>
                    <div className="hauth-review-val">
                      {form.address}, {form.city}, {form.state} {form.pinCode}, {form.country}
                    </div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Contact &amp; Email</div>
                    <div className="hauth-review-val">
                      {form.hospitalContact} · {form.hospitalEmail}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hauth-review-card">
                <div className="hauth-review-head">
                  <span className="hauth-review-title">2. Administrator Information</span>
                  <button type="button" className="btn btn--ghost" onClick={() => setCurrentStep(1)}>
                    Edit
                  </button>
                </div>
                <div className="hauth-review-grid">
                  <div>
                    <div className="hauth-review-label">Full Name &amp; Designation</div>
                    <div className="hauth-review-val">
                      {form.adminName} · {form.adminDesignation}
                    </div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Email &amp; Mobile</div>
                    <div className="hauth-review-val">
                      {form.adminEmail} · {form.adminMobile}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hauth-review-card">
                <div className="hauth-review-head">
                  <span className="hauth-review-title">3. Facilities &amp; Capacity</span>
                  <button type="button" className="btn btn--ghost" onClick={() => setCurrentStep(2)}>
                    Edit
                  </button>
                </div>
                <div className="hauth-review-grid">
                  <div>
                    <div className="hauth-review-label">Bed Capacity</div>
                    <div className="hauth-review-val">
                      Total: {form.totalBeds} (General: {form.generalBeds || 0}, Private:{' '}
                      {form.privateBeds || 0}, ER: {form.erBeds || 0}, ICU: {form.icuBeds || 0})
                    </div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Ambulances Operated</div>
                    <div className="hauth-review-val">{form.totalAmbulances}</div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Departments</div>
                    <div className="hauth-review-val">
                      {form.departments.join(', ')}
                      {form.otherDepartment ? ` (${form.otherDepartment})` : ''}
                    </div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Facilities</div>
                    <div className="hauth-review-val">
                      {form.facilities.length > 0 ? form.facilities.join(', ') : 'None selected'}
                      {form.additionalFacilities ? ` · ${form.additionalFacilities}` : ''}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hauth-review-card">
                <div className="hauth-review-head">
                  <span className="hauth-review-title">4. Verification Documents</span>
                  <button type="button" className="btn btn--ghost" onClick={() => setCurrentStep(3)}>
                    Edit
                  </button>
                </div>
                <div className="hauth-review-grid">
                  <div>
                    <div className="hauth-review-label">License / Registration Number</div>
                    <div className="hauth-review-val mono">{form.licenseNumber}</div>
                  </div>
                  <div>
                    <div className="hauth-review-label">Selected Documents</div>
                    <div className="hauth-review-val">
                      {[
                        documents.registrationCertificate?.name,
                        documents.governmentLicense?.name,
                        documents.accreditationCertificate?.name,
                        documents.supportingDocuments?.name,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="hauth-declarations">
                <label className="hauth-checkbox">
                  <input
                    type="checkbox"
                    checked={form.confirmAccurate}
                    onChange={(e) => setField('confirmAccurate', e.target.checked)}
                  />
                  <span>I confirm that the submitted hospital information is accurate.</span>
                </label>

                <label className="hauth-checkbox">
                  <input
                    type="checkbox"
                    checked={form.confirmAuthorized}
                    onChange={(e) => setField('confirmAuthorized', e.target.checked)}
                  />
                  <span>I am authorised to register this hospital.</span>
                </label>

                <label className="hauth-checkbox">
                  <input
                    type="checkbox"
                    checked={form.confirmTerms}
                    onChange={(e) => setField('confirmTerms', e.target.checked)}
                  />
                  <span>I agree to MediResQ&apos;s terms and privacy policy.</span>
                </label>
              </div>

              {submitResult && (
                <div className="hauth-alert hauth-alert--info" role="alert">
                  <div style={{ marginBottom: 10 }}>{submitResult.message}</div>
                  {submitResult.code === 'BACKEND_NOT_CONNECTED' && (
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={handlePreviewStatusPage}
                    >
                      <span>Preview Registration Status Page</span>
                      <Icon name="arrow" size={15} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {/* Wizard Navigation Footer */}
          <div className="hauth-wizard-footer">
            <div>
              {currentStep > 0 ? (
                <button type="button" className="btn btn--secondary" onClick={handleBack}>
                  <Icon name="chevronLeft" size={16} />
                  <span>Back</span>
                </button>
              ) : (
                <Link to="/hospital/auth/sign-in" className="btn btn--ghost">
                  Already registered? Sign In
                </Link>
              )}
            </div>

            <div className="hauth-wizard-footer__right">
              {currentStep < STEPS.length - 1 && (
                <button type="button" className="btn btn--secondary" onClick={handleSaveDraft}>
                  Save Progress
                </button>
              )}

              {currentStep < STEPS.length - 1 ? (
                <button type="button" className="btn btn--primary" onClick={handleNext}>
                  <span>Continue</span>
                  <Icon name="arrow" size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!canSubmit}
                  onClick={handleSubmitRegistration}
                >
                  <span>{submitting ? 'Submitting Registration…' : 'Submit Registration'}</span>
                  {!submitting && <Icon name="check" size={16} />}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
