import { useEffect, useState } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import { HOSPITAL_TYPES } from '../data/profileMock.js';
import './HospitalProfile.css';

function verificationTone(status) {
  if (status === 'Approved') return 'success';
  if (status === 'Rejected') return 'critical';
  if (status === 'Additional Information Required' || status === 'Pending Verification') return 'warning';
  return 'info';
}

function parseListInput(text) {
  return String(text || '')
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function HospitalProfile() {
  const { hospitalProfile, updateHospitalProfile } = useHospitalData();

  const [editingInfo, setEditingInfo] = useState(false);
  const [editingFacilities, setEditingFacilities] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(false);
  const [feedback, setFeedback] = useState(null); // { tone: 'success' | 'error', text: string }

  // Hospital Information form state
  const [infoForm, setInfoForm] = useState({});
  // Facilities & Specialties form state
  const [facForm, setFacForm] = useState({});
  // Administrator form state
  const [adminForm, setAdminForm] = useState({});

  useEffect(() => {
    setInfoForm({
      name: hospitalProfile.name || '',
      hospitalType: hospitalProfile.hospitalType || HOSPITAL_TYPES[0],
      licenseNumber: hospitalProfile.licenseNumber || '',
      establishedYear: hospitalProfile.establishedYear || '',
      address: hospitalProfile.address || '',
      city: hospitalProfile.city || '',
      state: hospitalProfile.state || '',
      pinCode: hospitalProfile.pinCode || '',
      country: hospitalProfile.country || '',
      officialEmail: hospitalProfile.officialEmail || '',
      contactNumber: hospitalProfile.contactNumber || '',
      website: hospitalProfile.website || '',
      logoDataUrl: hospitalProfile.logoDataUrl || null,
    });

    const f = hospitalProfile.facilitiesAndSpecialties || {};
    setFacForm({
      departments: (f.departments || []).join('\n'),
      specialties: (f.specialties || []).join('\n'),
      emergencyServices: (f.emergencyServices || []).join('\n'),
      facilities: (f.facilities || []).join('\n'),
      operatingHours: f.operatingHours || '',
      serviceDescription: f.serviceDescription || '',
    });

    const a = hospitalProfile.administrator || {};
    setAdminForm({
      name: a.name || '',
      designation: a.designation || '',
      officialEmail: a.officialEmail || '',
      contactNumber: a.contactNumber || '',
    });
  }, [hospitalProfile]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ tone: 'error', text: 'Please select a valid PNG, JPG, or SVG image file for the hospital logo.' });
      return;
    }
    if (file.size > 512 * 1024) {
      setFeedback({ tone: 'error', text: 'Logo image must be 512 KB or smaller for local browser demo persistence.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setInfoForm((prev) => ({ ...prev, logoDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveInfo = (e) => {
    e.preventDefault();
    if (!infoForm.name.trim()) {
      setFeedback({ tone: 'error', text: 'Hospital name is required.' });
      return;
    }
    const res = updateHospitalProfile({
      name: infoForm.name.trim(),
      hospitalType: infoForm.hospitalType,
      licenseNumber: infoForm.licenseNumber.trim(),
      establishedYear: infoForm.establishedYear.trim(),
      address: infoForm.address.trim(),
      city: infoForm.city.trim(),
      state: infoForm.state.trim(),
      pinCode: infoForm.pinCode.trim(),
      country: infoForm.country.trim(),
      officialEmail: infoForm.officialEmail.trim(),
      contactNumber: infoForm.contactNumber.trim(),
      website: infoForm.website.trim(),
      logoDataUrl: infoForm.logoDataUrl || null,
    });
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) setEditingInfo(false);
  };

  const handleSaveFacilities = (e) => {
    e.preventDefault();
    const res = updateHospitalProfile({
      facilitiesAndSpecialties: {
        departments: parseListInput(facForm.departments),
        specialties: parseListInput(facForm.specialties),
        emergencyServices: parseListInput(facForm.emergencyServices),
        facilities: parseListInput(facForm.facilities),
        operatingHours: facForm.operatingHours.trim(),
        serviceDescription: facForm.serviceDescription.trim(),
      },
    });
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) setEditingFacilities(false);
  };

  const handleSaveAdmin = (e) => {
    e.preventDefault();
    if (!adminForm.name.trim()) {
      setFeedback({ tone: 'error', text: 'Administrator name is required.' });
      return;
    }
    const res = updateHospitalProfile({
      administrator: {
        name: adminForm.name.trim(),
        designation: adminForm.designation.trim(),
        officialEmail: adminForm.officialEmail.trim(),
        contactNumber: adminForm.contactNumber.trim(),
      },
    });
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) setEditingAdmin(false);
  };

  const ver = hospitalProfile.verification || {};
  const fac = hospitalProfile.facilitiesAndSpecialties || {};
  const adm = hospitalProfile.administrator || {};
  const fullLocation = [hospitalProfile.city, hospitalProfile.state, hospitalProfile.pinCode, hospitalProfile.country]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="hospital-profile">
      {/* Institutional Hero Header */}
      <header className="hp-hero">
        <div className="hp-hero__identity">
          <div className="hp-logo-box" aria-hidden="true">
            {hospitalProfile.logoDataUrl ? (
              <img src={hospitalProfile.logoDataUrl} alt="" className="hp-logo-img" />
            ) : (
              <Icon name="building" size={26} />
            )}
          </div>
          <div>
            <div className="hp-hero__eyebrow">
              <span className="mono">{hospitalProfile.hospitalId}</span>
              <span className={`hp-pill hp-pill--${verificationTone(ver.status)}`}>
                {ver.status || 'Status Unavailable'}
              </span>
              <span className="hp-demo-tag">Demo Local Persistence</span>
            </div>
            <h1 className="hp-hero__title">{hospitalProfile.name}</h1>
            <p className="hp-hero__sub">
              {hospitalProfile.hospitalType || 'Hospital type not provided'} ·{' '}
              {fullLocation || 'Location not provided'}
              {hospitalProfile.updatedAt ? ` · Last updated ${hospitalProfile.updatedAt}` : ''}
            </p>
          </div>
        </div>
      </header>

      {feedback && (
        <div className={`hp-banner hp-banner--${feedback.tone}`} role="status" aria-live="polite">
          <span>{feedback.text}</span>
          <button
            type="button"
            className="hp-banner__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      {/* Section 1: Hospital Information */}
      <Card
        title="Hospital Information"
        subtitle="Institutional identity, address, and official contact details for the authenticated hospital"
        ripple="subtle"
        action={
          !editingInfo && (
            <button
              type="button"
              className="btn btn--secondary hp-btn-sm"
              onClick={() => setEditingInfo(true)}
            >
              Edit Profile
            </button>
          )
        }
      >
        {!editingInfo ? (
          <div className="hp-info-grid">
            <div className="hp-info-item">
              <span className="hp-info-label">Hospital Name</span>
              <strong>{hospitalProfile.name || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Hospital Type</span>
              <strong>{hospitalProfile.hospitalType || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Registration / License Number</span>
              <strong className="mono">{hospitalProfile.licenseNumber || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Established Year</span>
              <strong>{hospitalProfile.establishedYear || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item hp-info-item--wide">
              <span className="hp-info-label">Complete Address</span>
              <strong>
                {[hospitalProfile.address, fullLocation].filter(Boolean).join(', ') || 'Not provided'}
              </strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Official Email</span>
              <strong>{hospitalProfile.officialEmail || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Primary Contact Number</span>
              <strong className="mono">{hospitalProfile.contactNumber || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Website</span>
              <strong>{hospitalProfile.website || 'Not provided'}</strong>
            </div>
          </div>
        ) : (
          <form className="hp-form" onSubmit={handleSaveInfo}>
            <div className="hp-form-grid">
              <label className="hp-field">
                <span>Hospital Name *</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.name}
                  onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })}
                  required
                />
              </label>
              <label className="hp-field">
                <span>Hospital Type</span>
                <select
                  className="hp-input"
                  value={infoForm.hospitalType}
                  onChange={(e) => setInfoForm({ ...infoForm, hospitalType: e.target.value })}
                >
                  {HOSPITAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label className="hp-field">
                <span>Registration / License Number</span>
                <input
                  type="text"
                  className="hp-input mono"
                  value={infoForm.licenseNumber}
                  onChange={(e) => setInfoForm({ ...infoForm, licenseNumber: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Established Year</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.establishedYear}
                  onChange={(e) => setInfoForm({ ...infoForm, establishedYear: e.target.value })}
                  placeholder="e.g., 2014"
                />
              </label>
              <label className="hp-field hp-field--wide">
                <span>Street Address</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.address}
                  onChange={(e) => setInfoForm({ ...infoForm, address: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>City</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.city}
                  onChange={(e) => setInfoForm({ ...infoForm, city: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>State</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.state}
                  onChange={(e) => setInfoForm({ ...infoForm, state: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>PIN Code</span>
                <input
                  type="text"
                  className="hp-input mono"
                  value={infoForm.pinCode}
                  onChange={(e) => setInfoForm({ ...infoForm, pinCode: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Country</span>
                <input
                  type="text"
                  className="hp-input"
                  value={infoForm.country}
                  onChange={(e) => setInfoForm({ ...infoForm, country: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Official Email</span>
                <input
                  type="email"
                  className="hp-input"
                  value={infoForm.officialEmail}
                  onChange={(e) => setInfoForm({ ...infoForm, officialEmail: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Primary Contact Number</span>
                <input
                  type="text"
                  className="hp-input mono"
                  value={infoForm.contactNumber}
                  onChange={(e) => setInfoForm({ ...infoForm, contactNumber: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Website (Optional)</span>
                <input
                  type="url"
                  className="hp-input"
                  value={infoForm.website}
                  onChange={(e) => setInfoForm({ ...infoForm, website: e.target.value })}
                  placeholder="https://example.org"
                />
              </label>
              <label className="hp-field">
                <span>Hospital Logo (Optional, max 512 KB)</span>
                <div className="hp-logo-upload-row">
                  <input type="file" accept="image/*" onChange={handleLogoUpload} />
                  {infoForm.logoDataUrl && (
                    <button
                      type="button"
                      className="btn btn--ghost hp-btn-sm"
                      onClick={() => setInfoForm({ ...infoForm, logoDataUrl: null })}
                    >
                      Remove Logo
                    </button>
                  )}
                </div>
              </label>
            </div>

            <div className="hp-action-row">
              <button type="submit" className="btn btn--primary hp-btn-sm">
                <Icon name="check" size={14} />
                <span>Save Hospital Info</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost hp-btn-sm"
                onClick={() => setEditingInfo(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </Card>

      {/* Section 2: Facilities & Specialties */}
      <Card
        title="Facilities & Specialties"
        subtitle="Departments, emergency capabilities, operating hours, and institutional service overview"
        ripple="subtle"
        action={
          !editingFacilities && (
            <button
              type="button"
              className="btn btn--secondary hp-btn-sm"
              onClick={() => setEditingFacilities(true)}
            >
              Edit Facilities
            </button>
          )
        }
      >
        {!editingFacilities ? (
          <div className="hp-fac-layout">
            <div className="hp-note-box">
              <span className="hp-info-label">Operating Hours</span>
              <strong>{fac.operatingHours || 'Not provided'}</strong>
            </div>
            <div className="hp-note-box">
              <span className="hp-info-label">Hospital Service Description</span>
              <p>{fac.serviceDescription || 'Not provided'}</p>
            </div>

            <div className="hp-tag-groups">
              {[
                { label: 'Medical Departments', items: fac.departments },
                { label: 'Medical Specialties', items: fac.specialties },
                { label: 'Emergency Services', items: fac.emergencyServices },
                { label: 'Available Facilities', items: fac.facilities },
              ].map((group) => (
                <div key={group.label} className="hp-tag-group">
                  <span className="hp-info-label">{group.label}</span>
                  {Array.isArray(group.items) && group.items.length > 0 ? (
                    <div className="hp-tags">
                      {group.items.map((item) => (
                        <span key={item} className="hp-tag">
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="muted hp-empty-text">Not provided</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form className="hp-form" onSubmit={handleSaveFacilities}>
            <p className="hp-hint">
              Enter one item per line (or comma-separated) for departments, specialties, emergency
              services, and facilities.
            </p>
            <div className="hp-form-grid">
              <label className="hp-field">
                <span>Operating Hours</span>
                <input
                  type="text"
                  className="hp-input"
                  value={facForm.operatingHours}
                  onChange={(e) => setFacForm({ ...facForm, operatingHours: e.target.value })}
                />
              </label>
              <label className="hp-field hp-field--wide">
                <span>Hospital Service Description</span>
                <textarea
                  rows={2}
                  className="hp-input"
                  value={facForm.serviceDescription}
                  onChange={(e) => setFacForm({ ...facForm, serviceDescription: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Medical Departments</span>
                <textarea
                  rows={4}
                  className="hp-input"
                  value={facForm.departments}
                  onChange={(e) => setFacForm({ ...facForm, departments: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Medical Specialties</span>
                <textarea
                  rows={4}
                  className="hp-input"
                  value={facForm.specialties}
                  onChange={(e) => setFacForm({ ...facForm, specialties: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Emergency Services</span>
                <textarea
                  rows={4}
                  className="hp-input"
                  value={facForm.emergencyServices}
                  onChange={(e) => setFacForm({ ...facForm, emergencyServices: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Available Facilities</span>
                <textarea
                  rows={4}
                  className="hp-input"
                  value={facForm.facilities}
                  onChange={(e) => setFacForm({ ...facForm, facilities: e.target.value })}
                />
              </label>
            </div>
            <div className="hp-action-row">
              <button type="submit" className="btn btn--primary hp-btn-sm">
                <Icon name="check" size={14} />
                <span>Save Facilities &amp; Specialties</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost hp-btn-sm"
                onClick={() => setEditingFacilities(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </Card>

      {/* Bottom 2-column grid: Hospital Administrator + Verification Information */}
      <div className="hp-grid-2">
        {/* Section 3: Hospital Administrator */}
        <Card
          title="Hospital Administrator"
          subtitle="Authenticated administrator profile (password & login credentials are not managed here)"
          ripple="subtle"
          action={
            !editingAdmin && (
              <button
                type="button"
                className="btn btn--secondary hp-btn-sm"
                onClick={() => setEditingAdmin(true)}
              >
                Edit Contact
              </button>
            )
          }
        >
          {!editingAdmin ? (
            <div className="hp-info-grid hp-info-grid--single">
              <div className="hp-info-item">
                <span className="hp-info-label">Administrator Name</span>
                <strong>{adm.name || 'Not provided'}</strong>
              </div>
              <div className="hp-info-item">
                <span className="hp-info-label">Designation</span>
                <strong>{adm.designation || 'Not provided'}</strong>
              </div>
              <div className="hp-info-item">
                <span className="hp-info-label">Official Email</span>
                <strong>{adm.officialEmail || 'Not provided'}</strong>
              </div>
              <div className="hp-info-item">
                <span className="hp-info-label">Contact Number</span>
                <strong className="mono">{adm.contactNumber || 'Not provided'}</strong>
              </div>
              <div className="hp-info-item">
                <span className="hp-info-label">Account Role (Read-only)</span>
                <strong>{adm.role || 'Hospital Administrator'}</strong>
              </div>
            </div>
          ) : (
            <form className="hp-form" onSubmit={handleSaveAdmin}>
              <label className="hp-field">
                <span>Administrator Name *</span>
                <input
                  type="text"
                  className="hp-input"
                  value={adminForm.name}
                  onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                  required
                />
              </label>
              <label className="hp-field">
                <span>Designation</span>
                <input
                  type="text"
                  className="hp-input"
                  value={adminForm.designation}
                  onChange={(e) => setAdminForm({ ...adminForm, designation: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Official Email</span>
                <input
                  type="email"
                  className="hp-input"
                  value={adminForm.officialEmail}
                  onChange={(e) => setAdminForm({ ...adminForm, officialEmail: e.target.value })}
                />
              </label>
              <label className="hp-field">
                <span>Contact Number</span>
                <input
                  type="text"
                  className="hp-input mono"
                  value={adminForm.contactNumber}
                  onChange={(e) => setAdminForm({ ...adminForm, contactNumber: e.target.value })}
                />
              </label>
              <div className="hp-action-row">
                <button type="submit" className="btn btn--primary hp-btn-sm">
                  <Icon name="check" size={14} />
                  <span>Save Administrator</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost hp-btn-sm"
                  onClick={() => setEditingAdmin(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Card>

        {/* Section 4: Verification Information (Read-only) */}
        <Card
          title="Verification Information"
          subtitle="View-only institutional verification summary · Platform approvals are handled in Developer Console"
          ripple="subtle"
        >
          <div className="hp-info-grid hp-info-grid--single">
            <div className="hp-info-item">
              <span className="hp-info-label">Verification Status</span>
              <div>
                <span className={`hp-pill hp-pill--${verificationTone(ver.status)}`}>
                  {ver.status || 'Unavailable'}
                </span>
              </div>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Registration / License Number</span>
              <strong className="mono">{hospitalProfile.licenseNumber || 'Not provided'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Verification Submission Date</span>
              <strong>{ver.submittedAt || 'Not available'}</strong>
            </div>
            <div className="hp-info-item">
              <span className="hp-info-label">Approval / Review Status</span>
              <strong>{ver.reviewSummary || 'No review notes recorded.'}</strong>
            </div>
            {ver.additionalInfoRequired && (
              <div className="hp-warn-box">
                <span className="hp-info-label">Additional Information Required</span>
                <p>{ver.additionalInfoRequired}</p>
              </div>
            )}
            <div className="hp-info-item">
              <span className="hp-info-label">Submitted Verification Documents</span>
              {Array.isArray(ver.documents) && ver.documents.length > 0 ? (
                <ul className="hp-doc-list">
                  {ver.documents.map((doc) => (
                    <li key={doc.fileName}>
                      <strong>{doc.documentType}</strong> — <span className="mono">{doc.fileName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="muted hp-empty-text">
                  No verification documents stored in frontend demo mode. Official document
                  verification is handled during onboarding and reviewed by Platform Administrators
                  in the Developer Console.
                </span>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
