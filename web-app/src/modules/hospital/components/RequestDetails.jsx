import { useEffect, useState } from 'react';
import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { RequestStatusPill } from './RequestQueue.jsx';
import { REJECTION_PRESETS } from '../data/requestsMock.js';

function FieldValue({ value, mono = false }) {
  if (value === null || value === undefined || value === '') {
    return <div className="ir-info-item__value ir-info-item__value--na">Not available</div>;
  }
  return <div className={`ir-info-item__value ${mono ? 'mono' : ''}`}>{value}</div>;
}

export default function RequestDetails({
  request,
  erBays,
  erSummary,
  onMarkErChecked,
  onAccept,
  onDecline,
}) {
  const [erPanelOpen, setErPanelOpen] = useState(false);
  const [selectedBayId, setSelectedBayId] = useState('');
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineError, setDeclineError] = useState('');

  useEffect(() => {
    setErPanelOpen(Boolean(request?.erChecked && request?.status === 'Pending'));
    setSelectedBayId('');
    setDeclineOpen(false);
    setDeclineReason('');
    setDeclineError('');
  }, [request?.id, request?.status]);

  if (!request) {
    return (
      <Card title="Selected Request Details" ripple="subtle">
        <div className="ir-empty">
          <Icon name="pulse" size={26} />
          <p>Select an incoming emergency request from the queue to review details and respond.</p>
        </div>
      </Card>
    );
  }

  const availableBays = erBays.filter((b) => b.status === 'Available');
  const freeCount = erSummary.totalBays - erSummary.occupiedBays;

  const handleOpenErCheck = () => {
    setErPanelOpen(true);
    if (!request.erChecked) {
      onMarkErChecked(request.id);
    }
    if (!selectedBayId && availableBays.length > 0) {
      setSelectedBayId(availableBays[0].id);
    }
  };

  const handleAcceptClick = () => {
    const pickedBay =
      erBays.find((b) => b.id === selectedBayId && b.status === 'Available') ||
      availableBays[0] ||
      null;
    onAccept(request.id, pickedBay);
  };

  const handleConfirmDecline = (e) => {
    e.preventDefault();
    const trimmed = declineReason.trim();
    if (!trimmed) {
      setDeclineError('Please enter a reason before notifying the ambulance to forward the patient.');
      return;
    }
    onDecline(request.id, trimmed);
    setDeclineOpen(false);
    setDeclineReason('');
    setDeclineError('');
  };

  return (
    <Card
      title="Selected Request Details"
      subtitle="Incoming ambulance admission request · Check ER readiness before accepting"
      ripple
    >
      <div className="ir-details">
        {/* Top Case Summary Banner */}
        <div className="ir-details__banner">
          <div>
            <span className="mono muted">{request.id}</span>
            <h2 className="ir-details__title">{request.patient}</h2>
          </div>
          <div className="ir-details__badges">
            <StatusBadge status={request.severity} />
            <RequestStatusPill status={request.status} />
          </div>
        </div>

        {/* 1. Patient Information */}
        <div className="ir-section">
          <div className="ir-section__heading">Patient Information</div>
          <div className="ir-info-grid">
            <div className="ir-info-item">
              <div className="ir-info-item__label">Patient Name</div>
              <FieldValue value={request.patient} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Age</div>
              <FieldValue
                value={
                  request.age !== null && request.age !== undefined ? `${request.age} years` : null
                }
              />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Gender</div>
              <FieldValue value={request.gender} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Contact</div>
              <FieldValue value={request.contact} mono={Boolean(request.contact)} />
            </div>
          </div>
        </div>

        {/* 2. Emergency & Incoming Ambulance Information */}
        <div className="ir-section">
          <div className="ir-section__heading">Emergency &amp; Arriving Ambulance</div>
          <div className="ir-info-grid">
            <div className="ir-info-item">
              <div className="ir-info-item__label">Emergency Type</div>
              <FieldValue value={request.emergencyType || request.condition} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Condition</div>
              <FieldValue value={request.condition} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Incoming Ambulance</div>
              <div className="ir-info-item__value">
                <span className="mono">{request.incomingAmbulance?.id}</span> ·{' '}
                {request.incomingAmbulance?.vehicleType}
              </div>
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Ambulance Driver</div>
              <FieldValue value={request.incomingAmbulance?.driver} />
            </div>
            <div className="ir-info-item ir-info-item--full">
              <div className="ir-info-item__label">Current Location</div>
              <FieldValue value={request.location} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Distance &amp; ETA</div>
              <FieldValue value={`${request.eta} · ${request.distance}`} />
            </div>
            <div className="ir-info-item">
              <div className="ir-info-item__label">Received Time</div>
              <FieldValue value={request.received} />
            </div>
          </div>
        </div>

        {/* 3. Initial Medical Information */}
        <div className="ir-section">
          <div className="ir-section__heading">Initial Medical Information</div>

          <div className="ir-notes-box">
            <div className="ir-info-item__label" style={{ marginBottom: 4 }}>
              Incident &amp; Crew Notes
            </div>
            {request.notes ? (
              <span>{request.notes}</span>
            ) : (
              <span className="ir-info-item__value--na">Not available</span>
            )}
          </div>

          <div>
            <div className="ir-info-item__label" style={{ marginBottom: 6 }}>
              Reported Symptoms
            </div>
            {request.symptoms && request.symptoms.length > 0 ? (
              <div className="ir-symptoms">
                {request.symptoms.map((sym) => (
                  <span className="ir-symptom-tag" key={sym}>
                    {sym}
                  </span>
                ))}
              </div>
            ) : (
              <span className="ir-info-item__value--na" style={{ fontSize: 'var(--text-sm)' }}>
                Not available
              </span>
            )}
          </div>

          <div>
            <div className="ir-info-item__label" style={{ marginBottom: 6 }}>
              Available Vital Signs
            </div>
            <div className="ir-vitals-grid">
              <div className="ir-vital-card">
                <span className="ir-vital-card__label">Pulse</span>
                <span
                  className={
                    request.vitals?.pulse ? 'ir-vital-card__val' : 'ir-info-item__value--na'
                  }
                >
                  {request.vitals?.pulse || 'Not available'}
                </span>
              </div>
              <div className="ir-vital-card">
                <span className="ir-vital-card__label">Blood Pressure</span>
                <span
                  className={request.vitals?.bp ? 'ir-vital-card__val' : 'ir-info-item__value--na'}
                >
                  {request.vitals?.bp || 'Not available'}
                </span>
              </div>
              <div className="ir-vital-card">
                <span className="ir-vital-card__label">SpO2</span>
                <span
                  className={
                    request.vitals?.spo2 ? 'ir-vital-card__val' : 'ir-info-item__value--na'
                  }
                >
                  {request.vitals?.spo2 || 'Not available'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. ER Readiness Check & Admission Decision */}
        <div className="ir-section">
          <div className="ir-section__heading">ER Check &amp; Admission Response</div>

          {/* PENDING STATE */}
          {request.status === 'Pending' && !declineOpen && (
            <div className="ir-action-panel">
              {/* Step 1: Check Emergency Room Availability */}
              <div className="ir-er-check-header">
                <div>
                  <div className="ir-action-panel__title">
                    Step 1 — Check Emergency Room Availability
                  </div>
                  <div className="ir-action-panel__desc">
                    Verify ER bay readiness before confirming intake for ambulance{' '}
                    <span className="mono">{request.incomingAmbulance?.id}</span>.
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn ${request.erChecked ? 'btn--ghost' : 'btn--secondary'}`}
                  onClick={handleOpenErCheck}
                >
                  <Icon name="hospital" size={15} />
                  <span>{request.erChecked ? 'ER Checked ✓' : 'Check ER Availability'}</span>
                </button>
              </div>

              {erPanelOpen && (
                <div className="ir-er-panel">
                  <div className="ir-er-summary-grid">
                    <div className="ir-er-stat">
                      <span className="ir-er-stat__label">ER Occupancy</span>
                      <span className="ir-er-stat__val tabular">
                        {erSummary.occupiedBays}/{erSummary.totalBays} bays
                      </span>
                    </div>
                    <div className="ir-er-stat">
                      <span className="ir-er-stat__label">Available Now</span>
                      <span className="ir-er-stat__val ir-er-stat__val--ok tabular">
                        {freeCount} bays free
                      </span>
                    </div>
                    <div className="ir-er-stat">
                      <span className="ir-er-stat__label">ICU Backup</span>
                      <span className="ir-er-stat__val tabular">
                        {erSummary.icuBackupFree} beds ready
                      </span>
                    </div>
                  </div>

                  <div className="ir-action-panel__desc">
                    On-duty ER team: <strong>{erSummary.onDutyTeam}</strong>. Select an ER bay to
                    reserve upon acceptance:
                  </div>

                  <div className="ir-fleet-list" role="radiogroup" aria-label="Select ER bay">
                    {erBays.map((bay) => {
                      const isAvailable = bay.status === 'Available';
                      const isPicked = selectedBayId === bay.id;
                      return (
                        <button
                          key={bay.id}
                          type="button"
                          role="radio"
                          aria-checked={isPicked}
                          disabled={!isAvailable}
                          className={`ir-unit-option ${isPicked ? 'ir-unit-option--selected' : ''}`}
                          onClick={() => setSelectedBayId(bay.id)}
                        >
                          <div className="ir-unit-option__main">
                            <div className="ir-unit-option__title">
                              <span className="mono">{bay.id}</span>
                              <span>· {bay.type}</span>
                            </div>
                            <div className="ir-unit-option__meta">{bay.equipment}</div>
                          </div>
                          <StatusBadge status={bay.status} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Accept or Decline */}
              <div className="ir-step-divider" />

              <div>
                <div className="ir-action-panel__title">Step 2 — Respond to Arriving Ambulance</div>
                <div className="ir-action-panel__desc">
                  Accepting reserves the ER bay and alerts{' '}
                  <span className="mono">{request.incomingAmbulance?.id}</span> to proceed.
                  Declining notifies the ambulance to forward the patient to the next nearest
                  hospital.
                </div>
              </div>

              <div className="ir-action-buttons">
                <button
                  type="button"
                  className="btn ir-btn-accept"
                  disabled={!request.erChecked || availableBays.length === 0}
                  onClick={handleAcceptClick}
                  title={
                    !request.erChecked
                      ? 'Check ER availability first before accepting'
                      : 'Accept request and reserve selected ER bay'
                  }
                >
                  <Icon name="check" size={16} />
                  <span>
                    {selectedBayId
                      ? `Accept & Reserve ${selectedBayId}`
                      : 'Accept Request'}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn ir-btn-reject"
                  onClick={() => setDeclineOpen(true)}
                >
                  <Icon name="close" size={16} />
                  <span>Decline &amp; Forward Ambulance</span>
                </button>
              </div>

              {!request.erChecked && (
                <div className="ir-demo-note">
                  <Icon name="hospital" size={13} />
                  <span>Click &ldquo;Check ER Availability&rdquo; above to verify bay readiness before accepting.</span>
                </div>
              )}
            </div>
          )}

          {/* PENDING STATE — DECLINE & FORWARD CONFIRMATION */}
          {request.status === 'Pending' && declineOpen && (
            <form className="ir-reject-box" onSubmit={handleConfirmDecline}>
              <div className="ir-action-panel__title">
                Decline &amp; Notify Ambulance to Forward Patient
              </div>
              <div className="ir-action-panel__desc">
                Confirming will immediately send a redirect alert to{' '}
                <strong>
                  {request.incomingAmbulance?.id} ({request.incomingAmbulance?.driver})
                </strong>{' '}
                so they can forward the patient to the next nearest hospital.
              </div>

              <div className="ir-reject-presets">
                {REJECTION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="ir-preset-btn"
                    onClick={() => {
                      setDeclineReason(preset);
                      setDeclineError('');
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <textarea
                className="ir-textarea"
                value={declineReason}
                onChange={(e) => {
                  setDeclineReason(e.target.value);
                  if (declineError) setDeclineError('');
                }}
                placeholder="Enter reason for declining (sent with redirect alert)…"
                aria-label="Decline reason"
              />

              {declineError && <div className="ir-error-text">{declineError}</div>}

              <div className="ir-action-buttons">
                <button type="submit" className="btn ir-btn-reject">
                  <Icon name="bell" size={15} />
                  <span>Confirm Decline &amp; Notify Ambulance</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    setDeclineOpen(false);
                    setDeclineReason('');
                    setDeclineError('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* ACCEPTED STATE — ER RESERVED & AMBULANCE PROCEEDING */}
          {request.status === 'Accepted' && (
            <div className="ir-state-box ir-state-box--accepted">
              <div className="ir-state-box__title">
                <Icon name="check" size={18} />
                <span>Admission Accepted · Arriving Ambulance Notified</span>
              </div>
              <div className="ir-info-grid">
                <div className="ir-info-item">
                  <div className="ir-info-item__label">Reserved ER Bay</div>
                  <div className="ir-info-item__value">
                    {request.reservedErBay ? (
                      <>
                        <span className="mono">{request.reservedErBay.id}</span> ·{' '}
                        {request.reservedErBay.type}
                      </>
                    ) : (
                      'ER Intake Ready'
                    )}
                  </div>
                </div>
                <div className="ir-info-item">
                  <div className="ir-info-item__label">Arriving Ambulance</div>
                  <div className="ir-info-item__value">
                    <span className="mono">{request.incomingAmbulance?.id}</span> ·{' '}
                    {request.incomingAmbulance?.driver} (ETA {request.eta})
                  </div>
                </div>
                <div className="ir-info-item ir-info-item--full">
                  <div className="ir-info-item__label">Crew Notification Status</div>
                  <div className="ir-info-item__value">
                    {request.ambulanceNotification ||
                      'Ambulance crew notified to proceed directly to Emergency Gate.'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DECLINED / REJECTED STATE — AMBULANCE NOTIFIED TO FORWARD */}
          {request.status === 'Rejected' && (
            <div className="ir-state-box ir-state-box--rejected">
              <div className="ir-state-box__title">
                <Icon name="bell" size={17} />
                <span>Request Declined · Redirect Alert Sent to Ambulance</span>
              </div>
              <div className="ir-state-box__reason">
                <div className="ir-info-item__label" style={{ marginBottom: 4 }}>
                  Recorded Decline Reason
                </div>
                {request.rejectionReason || 'Not available'}
              </div>
              <div className="ir-state-box__reason">
                <div className="ir-info-item__label" style={{ marginBottom: 4 }}>
                  Ambulance Redirect Notification
                </div>
                {request.ambulanceNotification ||
                  `Redirect alert sent to ${request.incomingAmbulance?.id} to forward patient to the next nearest hospital.`}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
