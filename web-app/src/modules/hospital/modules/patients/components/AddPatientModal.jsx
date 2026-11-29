import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { BLOOD_GROUPS } from '../data/patientsMock.js';

const INITIAL_FORM = {
  name: '',
  age: '',
  gender: '',
  contact: '',
  emergencyType: '',
  symptomsText: '',
  bloodGroup: '',
  allergies: '',
  emergencyRef: '',
  ambulanceId: '',
  notes: '',
};

export default function AddPatientModal({ existingPatients, onCreate, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [confirmDuplicateOverride, setConfirmDuplicateOverride] = useState(false);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setConfirmDuplicateOverride(false);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  // Duplicate check by emergency reference or matching name + contact/age
  const potentialDuplicate = useMemo(() => {
    const normRef = form.emergencyRef.trim().toUpperCase();
    const normName = form.name.trim().toLowerCase();
    const normContact = form.contact.trim();

    if (normRef) {
      const byRef = existingPatients.find(
        (p) => p.emergencyRef && p.emergencyRef.toUpperCase() === normRef
      );
      if (byRef) {
        return {
          patient: byRef,
          reason: `Emergency reference ${normRef} is already linked to ${byRef.name} (${byRef.id}).`,
          hardBlock: true,
        };
      }
    }

    if (normName.length >= 3) {
      const byName = existingPatients.find((p) => {
        const sameName = p.name.toLowerCase() === normName;
        if (!sameName) return false;
        if (normContact && p.contact && p.contact === normContact) return true;
        if (form.age && p.age && String(p.age) === String(form.age)) return true;
        return false;
      });
      if (byName) {
        return {
          patient: byName,
          reason: `Possible duplicate found: ${byName.name} (${byName.id}) with matching details.`,
          hardBlock: false,
        };
      }
    }

    return null;
  }, [form.emergencyRef, form.name, form.contact, form.age, existingPatients]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Patient name is required.';
    if (form.age !== '' && (Number(form.age) < 0 || Number(form.age) > 125)) {
      next.age = 'Enter a valid age.';
    }
    if (!form.emergencyType.trim()) next.emergencyType = 'Emergency type is required.';

    if (potentialDuplicate?.hardBlock) {
      next.emergencyRef = potentialDuplicate.reason;
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (potentialDuplicate && !potentialDuplicate.hardBlock && !confirmDuplicateOverride) {
      setConfirmDuplicateOverride(true);
      return;
    }

    const symptoms = form.symptomsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onCreate({
      name: form.name.trim(),
      age: form.age !== '' ? Number(form.age) : null,
      gender: form.gender || null,
      contact: form.contact.trim() || null,
      emergencyType: form.emergencyType.trim(),
      symptoms,
      bloodGroup: form.bloodGroup || null,
      allergies: form.allergies.trim() || null,
      emergencyRef: form.emergencyRef.trim().toUpperCase() || null,
      ambulanceId: form.ambulanceId.trim().toUpperCase() || null,
      ambulanceNotes: form.notes.trim() || null,
    });
  };

  return (
    <div className="pa-backdrop pa-backdrop--center" onClick={onClose}>
      <div
        className="pa-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Manual Patient Registration"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pa-modal__header">
          <div>
            <h2 className="pa-modal__title">Manual Patient Registration</h2>
            <p className="pa-modal__sub">
              Fallback intake when automatic handover sync was missed. Does not mark ambulance
              handover as confirmed until staff verifies details.
            </p>
          </div>
          <button type="button" className="pa-close-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
          <div className="pa-modal__body">
            <div className="pa-warn-box">
              Records created here are tagged as <strong>Manual Registration</strong> (Awaiting
              Verification) so staff can verify handover details before formal admission.
            </div>

            {potentialDuplicate && (
              <div className="pa-warn-box" role="alert">
                {potentialDuplicate.reason}
                {!potentialDuplicate.hardBlock && confirmDuplicateOverride && (
                  <div style={{ marginTop: 4 }}>
                    Click &ldquo;Create Manual Record Anyway&rdquo; if you are certain this is a
                    separate patient.
                  </div>
                )}
              </div>
            )}

            <div className="pa-form-grid">
              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-name">
                  Patient Name <span className="pa-req">*</span>
                </label>
                <input
                  id="pat-name"
                  className={`pa-input ${errors.name ? 'pa-input--error' : ''}`}
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Full name or Unknown identifier"
                />
                {errors.name && <span className="pa-error">{errors.name}</span>}
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-age">
                  Age (Years)
                </label>
                <input
                  id="pat-age"
                  type="number"
                  min="0"
                  max="125"
                  className={`pa-input ${errors.age ? 'pa-input--error' : ''}`}
                  value={form.age}
                  onChange={(e) => setField('age', e.target.value)}
                  placeholder="Leave blank if unknown"
                />
                {errors.age && <span className="pa-error">{errors.age}</span>}
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-gender">
                  Gender
                </label>
                <select
                  id="pat-gender"
                  className="pa-input"
                  value={form.gender}
                  onChange={(e) => setField('gender', e.target.value)}
                >
                  <option value="">Not provided</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-contact">
                  Contact Number (Optional)
                </label>
                <input
                  id="pat-contact"
                  type="tel"
                  className="pa-input"
                  value={form.contact}
                  onChange={(e) => setField('contact', e.target.value)}
                  placeholder="+91 98000 00000"
                />
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-etype">
                  Emergency Type <span className="pa-req">*</span>
                </label>
                <input
                  id="pat-etype"
                  className={`pa-input ${errors.emergencyType ? 'pa-input--error' : ''}`}
                  value={form.emergencyType}
                  onChange={(e) => setField('emergencyType', e.target.value)}
                  placeholder="e.g. Cardiac Emergency, Trauma"
                />
                {errors.emergencyType && <span className="pa-error">{errors.emergencyType}</span>}
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-blood">
                  Blood Group (Optional)
                </label>
                <select
                  id="pat-blood"
                  className="pa-input"
                  value={form.bloodGroup}
                  onChange={(e) => setField('bloodGroup', e.target.value)}
                >
                  <option value="">Not provided</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pa-field pa-span-2">
                <label className="pa-label" htmlFor="pat-symptoms">
                  Reported Symptoms (comma-separated, optional)
                </label>
                <input
                  id="pat-symptoms"
                  className="pa-input"
                  value={form.symptomsText}
                  onChange={(e) => setField('symptomsText', e.target.value)}
                  placeholder="e.g. Chest pain, Shortness of breath"
                />
              </div>

              <div className="pa-field pa-span-2">
                <label className="pa-label" htmlFor="pat-allergies">
                  Known Allergies (Optional)
                </label>
                <input
                  id="pat-allergies"
                  className="pa-input"
                  value={form.allergies}
                  onChange={(e) => setField('allergies', e.target.value)}
                  placeholder="Leave blank if unknown or not provided"
                />
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-eref">
                  Emergency Request Ref (Optional)
                </label>
                <input
                  id="pat-eref"
                  className={`pa-input ${errors.emergencyRef ? 'pa-input--error' : ''}`}
                  value={form.emergencyRef}
                  onChange={(e) => setField('emergencyRef', e.target.value)}
                  placeholder="e.g. ER-24085"
                />
                {errors.emergencyRef && <span className="pa-error">{errors.emergencyRef}</span>}
              </div>

              <div className="pa-field">
                <label className="pa-label" htmlFor="pat-amb">
                  Ambulance ID (Optional)
                </label>
                <input
                  id="pat-amb"
                  className="pa-input"
                  value={form.ambulanceId}
                  onChange={(e) => setField('ambulanceId', e.target.value)}
                  placeholder="e.g. AMB-07"
                />
              </div>

              <div className="pa-field pa-span-2">
                <label className="pa-label" htmlFor="pat-notes">
                  Relevant Intake / Crew Notes (Optional)
                </label>
                <textarea
                  id="pat-notes"
                  className="pa-textarea"
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  placeholder="Essential emergency intake notes shared at arrival…"
                />
              </div>
            </div>
          </div>

          <div className="pa-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={Boolean(potentialDuplicate?.hardBlock)}
            >
              <Icon name="plus" size={16} />
              <span>
                {confirmDuplicateOverride
                  ? 'Create Manual Record Anyway'
                  : 'Save Manual Registration'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
