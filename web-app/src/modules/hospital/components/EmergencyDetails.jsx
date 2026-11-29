import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { EmergencyStagePill } from './EmergencyQueue.jsx';

const LIFECYCLE_STEPS = ['Accepted', 'En route', 'Arrived', 'Handover pending', 'Received'];
const PREP_STATES = ['Not started', 'Preparing', 'Ready'];

function FieldValue({ value, mono = false }) {
  if (value === null || value === undefined || value === '') {
    return <div className="ae-info-item__value ae-info-item__value--na">Not available</div>;
  }
  return <div className={`ae-info-item__value ${mono ? 'mono' : ''}`}>{value}</div>;
}

export default function EmergencyDetails({
  emergency,
  erSummary,
  onMarkArrived,
  onStartHandover,
  onCompleteHandover,
  onUpdatePreparation,
}) {
  if (!emergency) {
    return (
      <Card title="Selected Emergency Details" ripple="subtle">
        <div className="ae-empty">
          <Icon name="pulse" size={26} />
          <p>Select an active or completed emergency from the queue to monitor arrival and hospital readiness.</p>
        </div>
      </Card>
    );
  }

  const stage = emergency.emergencyStage || 'En route';
  const currentStepIdx = Math.max(1, LIFECYCLE_STEPS.indexOf(stage));
  const prepStatus = emergency.preparation?.status || 'Not started';
  const erTeamNotified = Boolean(emergency.preparation?.erTeamNotified);
  const freeErBays = Math.max(0, erSummary.totalBays - erSummary.occupiedBays);
  const isCompleted = stage === 'Received';

  const transportStatus =
    stage === 'En route'
      ? 'Transporting patient to hospital'
      : stage === 'Arrived'
        ? 'Arrived at Emergency Gate'
        : stage === 'Handover pending'
          ? 'At ER bay · Awaiting medical handover'
          : 'Handover completed · Patient received';

  return (
    <Card
      title="Selected Emergency Details"
      subtitle="Demonstration operations record · Track arrival, ER readiness and handover"
      ripple
    >
      <div className="ae-details">
        {/* Top Case Banner */}
        <div className="ae-details__banner">
          <div>
            <span className="mono muted">{emergency.id}</span>
            <h2 className="ae-details__title">{emergency.patient}</h2>
          </div>
          <div className="ae-details__badges">
            <StatusBadge status={emergency.severity} />
            <EmergencyStagePill stage={stage} />
          </div>
        </div>

        {/* 5-Stage Lifecycle Progress */}
        <div className="ae-stepper" aria-label="Emergency lifecycle progress">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const isDone = idx < currentStepIdx || (isCompleted && idx === LIFECYCLE_STEPS.length - 1);
            const isCurrent = idx === currentStepIdx && !isCompleted;
            return (
              <div
                key={step}
                className={`ae-step ${isDone ? 'ae-step--done' : ''} ${
                  isCurrent ? 'ae-step--current' : ''
                }`}
              >
                <span className="ae-step__dot" aria-hidden="true">
                  {isDone ? <Icon name="check" size={12} strokeWidth={2.5} /> : idx + 1}
                </span>
                <span>{step}</span>
              </div>
            );
          })}
        </div>

        {/* Lifecycle Action Bar */}
        {stage === 'En route' && (
          <div className="ae-action-panel">
            <div>
              <div className="ae-action-panel__title">Ambulance En Route to Hospital</div>
              <div className="ae-action-panel__desc">
                Confirm arrival once <span className="mono">{emergency.incomingAmbulance?.id}</span>{' '}
                reaches the emergency entrance.
              </div>
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onMarkArrived(emergency.id)}
            >
              <Icon name="ambulance" size={16} />
              <span>Mark as Arrived</span>
            </button>
          </div>
        )}

        {stage === 'Arrived' && (
          <div className="ae-action-panel">
            <div>
              <div className="ae-action-panel__title">
                Patient Arrived at {emergency.arrivedAt || 'Emergency Gate'}
              </div>
              <div className="ae-action-panel__desc">
                Initiate formal handover to transfer the patient from the ambulance crew to the ER
                medical team.
              </div>
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onStartHandover(emergency.id)}
            >
              <Icon name="pulse" size={16} />
              <span>Confirm Patient Handover</span>
            </button>
          </div>
        )}

        {stage === 'Handover pending' && (
          <div className="ae-action-panel">
            <div>
              <div className="ae-action-panel__title">Handover Pending — Medical Team Transfer</div>
              <div className="ae-action-panel__desc">
                Complete handover once the ER physician confirms patient intake and vital sign transfer.
              </div>
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onCompleteHandover(emergency.id)}
            >
              <Icon name="check" size={16} />
              <span>Complete Handover</span>
            </button>
          </div>
        )}

        {stage === 'Received' && (
          <div className="ae-completed-box">
            <div className="ae-completed-box__title">
              <Icon name="check" size={17} />
              <span>Patient Received by Medical Team</span>
            </div>
            <div className="ae-action-panel__desc">
              Arrived at <strong>{emergency.arrivedAt || 'Not available'}</strong> · Handover
              completed at <strong>{emergency.handoverAt || 'Not available'}</strong>. Record
              preserved in Completed Handover History.
            </div>
          </div>
        )}

        {/* 1. Patient Information */}
        <div className="ae-section">
          <div className="ae-section__heading">Patient Information</div>
          <div className="ae-info-grid">
            <div className="ae-info-item">
              <div className="ae-info-item__label">Patient Name</div>
              <FieldValue value={emergency.patient} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Age</div>
              <FieldValue
                value={
                  emergency.age !== null && emergency.age !== undefined
                    ? `${emergency.age} years`
                    : null
                }
              />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Gender</div>
              <FieldValue value={emergency.gender} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Contact</div>
              <FieldValue value={emergency.contact} mono={Boolean(emergency.contact)} />
            </div>
          </div>
        </div>

        {/* 2. Emergency Information */}
        <div className="ae-section">
          <div className="ae-section__heading">Emergency Information</div>
          <div className="ae-info-grid">
            <div className="ae-info-item">
              <div className="ae-info-item__label">Request ID</div>
              <FieldValue value={emergency.id} mono />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Emergency Type</div>
              <FieldValue value={emergency.emergencyType || emergency.condition} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Condition</div>
              <FieldValue value={emergency.condition} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Severity</div>
              <div style={{ marginTop: 2 }}>
                <StatusBadge status={emergency.severity} />
              </div>
            </div>
            <div className="ae-info-item ae-info-item--full">
              <div className="ae-info-item__label">Incident Location</div>
              <FieldValue value={emergency.location} />
            </div>
          </div>

          <div>
            <div className="ae-info-item__label" style={{ marginBottom: 6 }}>
              Reported Symptoms
            </div>
            {emergency.symptoms && emergency.symptoms.length > 0 ? (
              <div className="ae-symptoms">
                {emergency.symptoms.map((sym) => (
                  <span className="ae-symptom-tag" key={sym}>
                    {sym}
                  </span>
                ))}
              </div>
            ) : (
              <div className="ae-info-item__value--na" style={{ fontSize: 'var(--text-sm)' }}>
                Not available
              </div>
            )}
          </div>

          <div>
            <div className="ae-info-item__label" style={{ marginBottom: 6 }}>
              Available Vital Signs
            </div>
            <div className="ae-vitals-grid">
              <div className="ae-vital-card">
                <span className="ae-vital-card__label">Pulse</span>
                <span
                  className={
                    emergency.vitals?.pulse ? 'ae-vital-card__val' : 'ae-info-item__value--na'
                  }
                >
                  {emergency.vitals?.pulse || 'Not available'}
                </span>
              </div>
              <div className="ae-vital-card">
                <span className="ae-vital-card__label">Blood Pressure</span>
                <span
                  className={
                    emergency.vitals?.bp ? 'ae-vital-card__val' : 'ae-info-item__value--na'
                  }
                >
                  {emergency.vitals?.bp || 'Not available'}
                </span>
              </div>
              <div className="ae-vital-card">
                <span className="ae-vital-card__label">SpO2</span>
                <span
                  className={
                    emergency.vitals?.spo2 ? 'ae-vital-card__val' : 'ae-info-item__value--na'
                  }
                >
                  {emergency.vitals?.spo2 || 'Not available'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Incoming Ambulance (Already transporting the patient) */}
        <div className="ae-section">
          <div className="ae-section__heading">Incoming Ambulance</div>
          <div className="ae-info-grid">
            <div className="ae-info-item">
              <div className="ae-info-item__label">Ambulance ID</div>
              <FieldValue value={emergency.incomingAmbulance?.id} mono />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Vehicle Type</div>
              <FieldValue value={emergency.incomingAmbulance?.vehicleType} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Driver Name</div>
              <FieldValue value={emergency.incomingAmbulance?.driver} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Estimated Arrival Time</div>
              <FieldValue value={emergency.eta} />
            </div>
            <div className="ae-info-item ae-info-item--full">
              <div className="ae-info-item__label">Current Transport Status</div>
              <FieldValue value={transportStatus} />
            </div>
          </div>
        </div>

        {/* 4. Arrival Monitoring */}
        <div className="ae-section">
          <div className="ae-section__heading">Arrival Monitoring</div>
          <div className="ae-info-grid">
            <div className="ae-info-item">
              <div className="ae-info-item__label">Accepted Time</div>
              <FieldValue value={emergency.acceptedAt || emergency.received} mono />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Estimated Arrival</div>
              <FieldValue value={emergency.eta} />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Arrival Confirmation Status</div>
              <FieldValue
                value={emergency.arrivedAt ? 'Arrival confirmed' : 'Awaiting arrival confirmation'}
              />
            </div>
            <div className="ae-info-item">
              <div className="ae-info-item__label">Time of Arrival</div>
              <FieldValue value={emergency.arrivedAt} mono={Boolean(emergency.arrivedAt)} />
            </div>
          </div>
        </div>

        {/* 5. Hospital Preparation */}
        <div className="ae-section">
          <div className="ae-section__heading">Hospital Preparation</div>
          <div className="ae-prep-box">
            <div className="ae-info-grid">
              <div className="ae-info-item">
                <div className="ae-info-item__label">Emergency Room Readiness</div>
                <FieldValue value={prepStatus} />
              </div>
              <div className="ae-info-item">
                <div className="ae-info-item__label">Reserved Bed / ER Availability</div>
                <FieldValue
                  value={
                    emergency.reservedErBay
                      ? `${emergency.reservedErBay.id} · ${emergency.reservedErBay.type}`
                      : `${freeErBays} ER bays available (${erSummary.occupiedBays}/${erSummary.totalBays} occupied)`
                  }
                />
              </div>
              <div className="ae-info-item">
                <div className="ae-info-item__label">Recorded Equipment / Facilities</div>
                <FieldValue value={emergency.preparation?.requiredEquipment} />
              </div>
              <div className="ae-info-item">
                <div className="ae-info-item__label">ER Team Notification</div>
                <FieldValue
                  value={erTeamNotified ? 'ER team notified' : 'Notification pending'}
                />
              </div>
            </div>

            {!isCompleted && (
              <div className="ae-prep-controls">
                <div className="ae-filter-group">
                  <span className="ae-filter-label">Update Preparation Status</span>
                  <div className="filter-pills" role="group" aria-label="Preparation status">
                    {PREP_STATES.map((state) => (
                      <button
                        key={state}
                        type="button"
                        className={`filter-pill ${prepStatus === state ? 'is-active' : ''}`}
                        onClick={() => onUpdatePreparation(emergency.id, { status: state })}
                      >
                        {state}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="ae-prep-toggle">
                  <input
                    type="checkbox"
                    checked={erTeamNotified}
                    onChange={(e) =>
                      onUpdatePreparation(emergency.id, { erTeamNotified: e.target.checked })
                    }
                  />
                  <span>ER medical team notified</span>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
