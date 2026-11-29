import { useEffect, useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { ER_SEVERITIES, ER_STATUSES } from '../../patients/data/patientsMock.js';
import { SeverityBadge, ErStatusBadge } from './ErQueueTable.jsx';

const ASSESSMENT_STATUSES = ['Pending', 'In Progress', 'Completed'];
const INPATIENT_DEPARTMENTS = [
  'General Medicine',
  'Cardiology',
  'Orthopaedics',
  'Neurology',
  'Pulmonology',
  'Emergency Medicine',
];

export default function ErPatientDrawer({
  patient,
  rooms,
  onClose,
  onSaveTriage,
  onUpdateErStatus,
  onOpenAssignBay,
  onOpenChangeBay,
  onReleaseBed,
  onAdmitToInpatient,
}) {
  const [severity, setSeverity] = useState(patient?.severity || 'Serious');
  const [symptomsInput, setSymptomsInput] = useState((patient?.symptoms || []).join(', '));
  const [assessmentStatus, setAssessmentStatus] = useState(
    patient?.triage?.assessmentStatus || 'Pending'
  );
  const [triageNotes, setTriageNotes] = useState(patient?.triage?.notes || '');

  const [nextStatus, setNextStatus] = useState(patient?.erStatus || 'Waiting for Assessment');
  const [statusNote, setStatusNote] = useState('');

  const [showInpatientPanel, setShowInpatientPanel] = useState(false);
  const [inpatientDept, setInpatientDept] = useState(patient?.department || 'General Medicine');
  const [selectedInpatientBedKey, setSelectedInpatientBedKey] = useState('');
  const [inpatientNote, setInpatientNote] = useState('');

  useEffect(() => {
    if (!patient) return;
    setSeverity(patient.severity || 'Serious');
    setSymptomsInput((patient.symptoms || []).join(', '));
    setAssessmentStatus(patient.triage?.assessmentStatus || 'Pending');
    setTriageNotes(patient.triage?.notes || '');
    setNextStatus(patient.erStatus || 'Waiting for Assessment');
    setStatusNote('');
    setShowInpatientPanel(false);
    setInpatientDept(patient.department || 'General Medicine');
    setSelectedInpatientBedKey('');
    setInpatientNote('');
  }, [patient]);

  const availableInpatientBeds = useMemo(
    () =>
      rooms.flatMap((r) =>
        r.beds
          .filter((b) => b.status === 'Available')
          .map((b) => ({
            key: `${r.roomNumber}::${b.id}`,
            roomNumber: r.roomNumber,
            bedId: b.id,
            category: r.category,
            roomType: r.roomType,
          }))
      ),
    [rooms]
  );

  if (!patient) return null;

  const isClosed =
    patient.erStatus === 'Discharged' || patient.erStatus === 'Transferred';
  const isInpatient = patient.erStatus === 'Admitted to Inpatient Care';

  const handleTriageSubmit = (e) => {
    e.preventDefault();
    const parsedSymptoms = symptomsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSaveTriage(patient.id, {
      severity,
      symptoms: parsedSymptoms,
      assessmentStatus,
      notes: triageNotes,
    });
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (nextStatus === patient.erStatus && !statusNote.trim()) return;
    if (nextStatus === 'Admitted to Inpatient Care') {
      setShowInpatientPanel(true);
      return;
    }
    const confirmed = window.confirm(
      `Confirm updating ${patient.name} (${patient.id}) ER status to "${nextStatus}"?`
    );
    if (!confirmed) return;
    onUpdateErStatus(patient.id, nextStatus, statusNote);
    setStatusNote('');
  };

  const handleReleaseClick = () => {
    if (!patient.assignedBedId) return;
    const confirmed = window.confirm(
      `Release bed ${patient.assignedBedId} back to Available? ${patient.name}'s operational status ("${patient.erStatus}") will NOT be changed automatically.`
    );
    if (!confirmed) return;
    onReleaseBed(patient.id);
  };

  const handleInpatientSubmit = (e) => {
    e.preventDefault();
    let inpatientTarget = null;
    if (selectedInpatientBedKey) {
      const [roomNumber, bedId] = selectedInpatientBedKey.split('::');
      inpatientTarget = { isEmergency: false, roomNumber, bedId };
    }
    const confirmed = window.confirm(
      `Admit ${patient.name} (${patient.id}) to Inpatient Care (${inpatientDept})? This preserves the same patient record${
        patient.assignedIsEmergency && patient.assignedBedId
          ? ` and releases ${patient.assignedBedId}`
          : ''
      }.`
    );
    if (!confirmed) return;
    onAdmitToInpatient(patient.id, {
      department: inpatientDept,
      inpatientTarget,
      note: inpatientNote,
    });
    setShowInpatientPanel(false);
  };

  const historyList = Array.isArray(patient.erHistory) ? [...patient.erHistory].reverse() : [];

  return (
    <div className="er-backdrop" onClick={onClose}>
      <aside
        className="er-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Emergency Room details for ${patient.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="er-drawer__header">
          <div>
            <div className="er-drawer__eyebrow">
              <span className="mono">{patient.id}</span>
              <SeverityBadge severity={patient.severity} />
              <ErStatusBadge status={patient.erStatus} />
            </div>
            <h2 className="er-drawer__title">{patient.name || 'Unknown Patient'}</h2>
            <p className="er-drawer__sub">
              {patient.age != null ? `${patient.age} yrs` : 'Age unknown'} ·{' '}
              {patient.gender || 'Gender not provided'} · Ref:{' '}
              <span className="mono">{patient.emergencyRef || 'Not provided'}</span>
            </p>
          </div>
          <button
            type="button"
            className="er-close-btn"
            onClick={onClose}
            aria-label="Close patient details"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="er-drawer__body">
          {/* Section 1: Emergency Coordination Summary */}
          <section className="er-section">
            <h3 className="er-section__title">Emergency Coordination Details</h3>
            <div className="er-info-grid">
              <div className="er-info-item">
                <span className="er-info-label">Emergency Type</span>
                <strong>{patient.emergencyType || 'Not provided'}</strong>
              </div>
              <div className="er-info-item">
                <span className="er-info-label">Ambulance Unit</span>
                <strong className="mono">{patient.ambulanceId || 'Not provided'}</strong>
              </div>
              <div className="er-info-item">
                <span className="er-info-label">Handover Time</span>
                <strong>{patient.handoverDateTime || 'Not provided'}</strong>
              </div>
              <div className="er-info-item">
                <span className="er-info-label">Contact</span>
                <strong>{patient.contact || 'Not provided'}</strong>
              </div>
              <div className="er-info-item">
                <span className="er-info-label">Blood Group / Allergies</span>
                <strong>
                  {patient.bloodGroup || 'Unknown'} · {patient.allergies || 'None reported'}
                </strong>
              </div>
              <div className="er-info-item">
                <span className="er-info-label">Assigned Bed</span>
                <strong className="mono">{patient.roomBed || 'Unassigned'}</strong>
              </div>
            </div>
            {patient.ambulanceNotes && (
              <div className="er-note-box">
                <span className="er-info-label">Ambulance Handover Notes</span>
                <p>{patient.ambulanceNotes}</p>
              </div>
            )}
          </section>

          {/* Section 2: Emergency Treatment Bay Assignment */}
          <section className="er-section">
            <h3 className="er-section__title">Emergency Bed Coordination</h3>
            <div className="er-action-box">
              <div className="er-action-box__info">
                <span>
                  Current Bed:{' '}
                  <strong className="mono">{patient.roomBed || 'Unassigned'}</strong>
                </span>
                <span className="er-cell-sub">
                  Releasing a bed returns it to Available without altering the patient&apos;s ER status.
                </span>
              </div>
              <div className="er-action-row">
                {!isClosed && !isInpatient && !patient.assignedBedId && (
                  <button
                    type="button"
                    className="btn btn--primary er-btn-sm"
                    onClick={() => onOpenAssignBay(patient)}
                  >
                    <Icon name="bed" size={14} />
                    <span>Assign ER Bay</span>
                  </button>
                )}
                {!isClosed && !isInpatient && patient.assignedBedId && (
                  <>
                    <button
                      type="button"
                      className="btn btn--secondary er-btn-sm"
                      onClick={() => onOpenChangeBay(patient)}
                    >
                      <Icon name="swap" size={14} />
                      <span>Change ER Bay</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost er-btn-sm"
                      onClick={handleReleaseClick}
                    >
                      Release Bed
                    </button>
                  </>
                )}
                {!isClosed && !isInpatient && (
                  <button
                    type="button"
                    className="btn btn--secondary er-btn-sm"
                    onClick={() => setShowInpatientPanel((v) => !v)}
                  >
                    <Icon name="hospital" size={14} />
                    <span>Admit to Inpatient Care</span>
                  </button>
                )}
              </div>
            </div>

            {showInpatientPanel && !isClosed && !isInpatient && (
              <form className="er-subpanel" onSubmit={handleInpatientSubmit}>
                <h4 className="er-subpanel__title">Transition to Inpatient Admission</h4>
                <p className="er-cell-sub">
                  Preserves patient record <strong className="mono">{patient.id}</strong> (no
                  duplicate patient created) and releases any active ER bay.
                </p>
                <div className="er-form-grid">
                  <label className="er-field">
                    <span>Target Department</span>
                    <select
                      className="er-input"
                      value={inpatientDept}
                      onChange={(e) => setInpatientDept(e.target.value)}
                    >
                      {INPATIENT_DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="er-field">
                    <span>Available Inpatient Bed (Optional)</span>
                    <select
                      className="er-input"
                      value={selectedInpatientBedKey}
                      onChange={(e) => setSelectedInpatientBedKey(e.target.value)}
                    >
                      <option value="">Leave unassigned (assign later in Admissions)</option>
                      {availableInpatientBeds.map((b) => (
                        <option key={b.key} value={b.key}>
                          {b.bedId} — Room {b.roomNumber} ({b.category} · {b.roomType})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="er-field">
                  <span>Transfer Note (Optional)</span>
                  <input
                    type="text"
                    className="er-input"
                    value={inpatientNote}
                    onChange={(e) => setInpatientNote(e.target.value)}
                    placeholder="e.g., Stabilized in ER; ready for ward observation"
                  />
                </label>

                <div className="er-action-row">
                  <button type="submit" className="btn btn--primary er-btn-sm">
                    Confirm Inpatient Admission
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost er-btn-sm"
                    onClick={() => setShowInpatientPanel(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Section 3: Triage & Assessment */}
          <section className="er-section">
            <div className="er-section__head">
              <h3 className="er-section__title">Triage &amp; Assessment</h3>
              <span className="er-cell-sub">
                {patient.triage?.assessedAt
                  ? `Last assessed: ${patient.triage.assessedAt}`
                  : 'Not assessed yet'}
              </span>
            </div>
            <p className="er-disclaimer">
              Operational coordination only — update reported severity, symptoms, and handover notes
              without recording clinical diagnoses or prescriptions.
            </p>
            <form className="er-form" onSubmit={handleTriageSubmit}>
              <div className="er-form-grid">
                <label className="er-field">
                  <span>Emergency Severity</span>
                  <select
                    className="er-input"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    {ER_SEVERITIES.map((sev) => (
                      <option key={sev} value={sev}>
                        {sev}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="er-field">
                  <span>Assessment Status</span>
                  <select
                    className="er-input"
                    value={assessmentStatus}
                    onChange={(e) => setAssessmentStatus(e.target.value)}
                  >
                    {ASSESSMENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="er-field">
                <span>Reported Symptoms (comma-separated)</span>
                <input
                  type="text"
                  className="er-input"
                  value={symptomsInput}
                  onChange={(e) => setSymptomsInput(e.target.value)}
                  placeholder="e.g., Shortness of breath, Chest tightness"
                />
              </label>

              <label className="er-field">
                <span>Important Operational Notes</span>
                <textarea
                  rows={2}
                  className="er-input"
                  value={triageNotes}
                  onChange={(e) => setTriageNotes(e.target.value)}
                  placeholder="Coordination or bay-readiness notes…"
                />
              </label>

              <div className="er-action-row">
                <button type="submit" className="btn btn--primary er-btn-sm">
                  <Icon name="check" size={14} />
                  <span>Save Triage Update</span>
                </button>
              </div>
            </form>
          </section>

          {/* Section 4: Operational Case Status Lifecycle */}
          <section className="er-section">
            <h3 className="er-section__title">Operational Case Status</h3>
            <form className="er-form" onSubmit={handleStatusSubmit}>
              <div className="er-form-grid">
                <label className="er-field">
                  <span>Update ER Status</span>
                  <select
                    className="er-input"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {ER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="er-field">
                  <span>Status Note (Optional)</span>
                  <input
                    type="text"
                    className="er-input"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Reason or coordination update…"
                  />
                </label>
              </div>
              <div className="er-action-row">
                <button type="submit" className="btn btn--secondary er-btn-sm">
                  Update Case Status
                </button>
              </div>
            </form>
          </section>

          {/* Section 5: Status & Event History */}
          <section className="er-section">
            <h3 className="er-section__title">Status &amp; Event History</h3>
            {historyList.length === 0 ? (
              <p className="muted">No status events recorded yet.</p>
            ) : (
              <ol className="er-timeline">
                {historyList.map((entry, idx) => (
                  <li key={`${entry.timestamp}-${idx}`} className="er-timeline__item">
                    <span className="er-timeline__dot" aria-hidden="true" />
                    <div className="er-timeline__content">
                      <div className="er-timeline__top">
                        <strong>{entry.status}</strong>
                        <span className="er-cell-sub mono">{entry.timestamp}</span>
                      </div>
                      <p className="er-timeline__note">{entry.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
