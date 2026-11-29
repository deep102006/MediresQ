import Icon from '../../../../../components/ui/Icon.jsx';

export function PatientStatusPill({ status }) {
  const tone =
    status === 'Admitted'
      ? 'success'
      : status === 'Emergency'
        ? 'critical'
        : status === 'Manual Registration' || status === 'Awaiting Verification'
          ? 'warning'
          : 'neutral';
  return <span className={`pa-pill pa-pill--${tone}`}>{status}</span>;
}

function Val({ value, mono = false }) {
  if (value === null || value === undefined || value === '') {
    return <div className="pa-info-val pa-info-val--na">Not provided</div>;
  }
  return <div className={`pa-info-val ${mono ? 'mono' : ''}`}>{value}</div>;
}

export default function PatientDetails({
  patient,
  onVerifyManual,
  onOpenAssignBed,
  onOpenChangeBed,
  onDischarge,
  onClose,
}) {
  if (!patient) return null;

  const isManualUnverified =
    patient.status === 'Manual Registration' || patient.status === 'Awaiting Verification';
  const isActive = patient.status === 'Admitted' || patient.status === 'Emergency';
  const hasBed = Boolean(patient.assignedBedId);

  return (
    <div className="pa-backdrop" onClick={onClose}>
      <aside
        className="pa-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Patient details for ${patient.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pa-drawer__header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="pa-drawer__title">{patient.name}</h2>
              <PatientStatusPill status={patient.status} />
            </div>
            <p className="pa-drawer__sub">
              Patient ID <span className="mono">{patient.id}</span> · {patient.registrationSource}
            </p>
          </div>
          <button type="button" className="pa-close-btn" onClick={onClose} aria-label="Close details">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="pa-drawer__body">
          {isManualUnverified && (
            <div className="pa-warn-box">
              Manually registered fallback record. Ambulance handover has not been automatically
              confirmed—verify intake details before assigning a bed.
            </div>
          )}

          {/* 1. Patient Identity & Essential Info */}
          <div className="pa-sec">
            <div className="pa-sec__heading">Patient Information</div>
            <div className="pa-info-grid">
              <div className="pa-info-item">
                <div className="pa-info-label">Patient Name</div>
                <Val value={patient.name} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Unique Patient ID</div>
                <Val value={patient.id} mono />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Age</div>
                <Val
                  value={
                    patient.age !== null && patient.age !== undefined ? `${patient.age} years` : null
                  }
                />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Gender</div>
                <Val value={patient.gender} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Contact</div>
                <Val value={patient.contact} mono={Boolean(patient.contact)} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Blood Group</div>
                <Val value={patient.bloodGroup} mono={Boolean(patient.bloodGroup)} />
              </div>
              <div className="pa-info-item pa-info-item--full">
                <div className="pa-info-label">Known Allergies</div>
                <Val value={patient.allergies} />
              </div>
            </div>
          </div>

          {/* 2. Emergency Coordination & Handover */}
          <div className="pa-sec">
            <div className="pa-sec__heading">Emergency &amp; Ambulance Handover</div>
            <div className="pa-info-grid">
              <div className="pa-info-item">
                <div className="pa-info-label">Emergency Request Ref</div>
                <Val value={patient.emergencyRef} mono={Boolean(patient.emergencyRef)} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Ambulance ID</div>
                <Val value={patient.ambulanceId} mono={Boolean(patient.ambulanceId)} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Emergency Type</div>
                <Val value={patient.emergencyType} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Hospital Handover Date &amp; Time</div>
                <Val value={patient.handoverDateTime} mono={Boolean(patient.handoverDateTime)} />
              </div>
              <div className="pa-info-item pa-info-item--full">
                <div className="pa-info-label">Incident / Emergency Location</div>
                <Val value={patient.incidentLocation} />
              </div>
              <div className="pa-info-item pa-info-item--full">
                <div className="pa-info-label">Reported Symptoms</div>
                {patient.symptoms && patient.symptoms.length > 0 ? (
                  <div className="pa-symptoms" style={{ marginTop: 4 }}>
                    {patient.symptoms.map((s) => (
                      <span key={s} className="pa-symptom-tag">
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="pa-info-val pa-info-val--na">Not provided</div>
                )}
              </div>
              <div className="pa-info-item pa-info-item--full">
                <div className="pa-info-label">Notes Shared by Ambulance Personnel</div>
                <Val value={patient.ambulanceNotes} />
              </div>
            </div>
          </div>

          {/* 3. Hospital Admission & Bed Assignment */}
          <div className="pa-sec">
            <div className="pa-sec__heading">Admission &amp; Room Assignment</div>
            <div className="pa-info-grid">
              <div className="pa-info-item">
                <div className="pa-info-label">Admission Status</div>
                <Val value={patient.status} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Admission Date &amp; Time</div>
                <Val value={patient.admissionDateTime} mono={Boolean(patient.admissionDateTime)} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Assigned Department</div>
                <Val value={patient.department} />
              </div>
              <div className="pa-info-item">
                <div className="pa-info-label">Room / Bed Assignment</div>
                <Val value={patient.roomBed} />
              </div>
              {patient.dischargedAt && (
                <div className="pa-info-item pa-info-item--full">
                  <div className="pa-info-label">Discharged Date &amp; Time</div>
                  <Val value={patient.dischargedAt} mono />
                </div>
              )}
            </div>
          </div>

          {/* 4. Bed Assignment & Discharge Actions */}
          <div className="pa-sec">
            <div className="pa-sec__heading">Bed Assignment &amp; Discharge</div>
            <div className="pa-action-box">
              <div className="pa-action-row">
                {isManualUnverified && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onVerifyManual(patient.id)}
                  >
                    <Icon name="check" size={15} />
                    <span>Verify &amp; Mark Admitted</span>
                  </button>
                )}

                {isActive && !hasBed && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onOpenAssignBed(patient)}
                  >
                    <Icon name="bed" size={15} />
                    <span>Assign Bed</span>
                  </button>
                )}

                {isActive && hasBed && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => onOpenChangeBed(patient)}
                  >
                    <Icon name="swap" size={15} />
                    <span>Change Bed</span>
                  </button>
                )}

                {isActive && (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => onDischarge(patient.id)}
                  >
                    <Icon name="check" size={15} />
                    <span>Discharge Patient</span>
                  </button>
                )}

                {patient.status === 'Discharged' && (
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    Patient discharged and bed released. Historical admission record preserved.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pa-drawer__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
