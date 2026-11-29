import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';

const ACTIVE_ER_STATUSES = [
  'Waiting for Assessment',
  'Under Assessment',
  'Awaiting Treatment Bay',
  'Under Treatment',
  'Stabilized',
];

export default function ErBedSelectModal({
  mode, // 'assign-er-bed' | 'change-er-bed' | 'assign-patient-to-bay'
  patient,
  targetBay,
  erBeds,
  patients,
  onConfirmBed,
  onClose,
}) {
  const [selectedBedId, setSelectedBedId] = useState(targetBay?.id || null);
  const [selectedPatientId, setSelectedPatientId] = useState(patient?.id || null);

  // Strictly Available ER beds only (never Occupied, Reserved, or Under Maintenance)
  const availableErBeds = useMemo(
    () => erBeds.filter((b) => b.status === 'Available'),
    [erBeds]
  );

  // Unassigned active ER patients eligible for a clicked Available bay
  const unassignedErPatients = useMemo(
    () =>
      patients.filter(
        (p) =>
          (ACTIVE_ER_STATUSES.includes(p.erStatus) || p.status === 'Emergency') &&
          !p.assignedBedId
      ),
    [patients]
  );

  const isAssignToBayMode = mode === 'assign-patient-to-bay';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isAssignToBayMode) {
      if (!selectedPatientId || !targetBay) return;
      onConfirmBed(selectedPatientId, { isEmergency: true, roomNumber: 'ER', bedId: targetBay.id });
    } else {
      if (!patient || !selectedBedId) return;
      onConfirmBed(patient.id, { isEmergency: true, roomNumber: 'ER', bedId: selectedBedId });
    }
  };

  return (
    <div className="er-backdrop er-backdrop--center" onClick={onClose}>
      <div
        className="er-modal"
        role="dialog"
        aria-modal="true"
        aria-label={
          isAssignToBayMode
            ? `Assign Patient to ${targetBay?.id}`
            : mode === 'change-er-bed'
              ? 'Change Emergency Treatment Bay'
              : 'Assign Emergency Treatment Bay'
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div className="er-modal__header">
          <div>
            <h2 className="er-modal__title">
              {isAssignToBayMode
                ? `Assign Patient to ${targetBay?.id}`
                : mode === 'change-er-bed'
                  ? 'Change Emergency Treatment Bay'
                  : 'Assign Available Emergency Bay'}
            </h2>
            <p className="er-modal__sub">
              {isAssignToBayMode ? (
                <>
                  {targetBay?.bayName} · Only unassigned active ER patients are listed.
                </>
              ) : (
                <>
                  Patient: <strong>{patient?.name}</strong> (
                  <span className="mono">{patient?.id}</span>)
                  {patient?.assignedBedId ? ` · Currently in ${patient.assignedBedId}` : ''}
                </>
              )}
            </p>
          </div>
          <button type="button" className="er-close-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="er-modal__body">
            {mode === 'change-er-bed' && (
              <div className="er-warn-box">
                Transferring will atomically release{' '}
                <strong className="mono">{patient?.assignedBedId}</strong> back to Available and
                occupy the newly selected ER bay.
              </div>
            )}

            {isAssignToBayMode ? (
              unassignedErPatients.length === 0 ? (
                <p className="muted" style={{ textAlign: 'center', padding: '20px 0' }}>
                  No unassigned active ER patients are currently waiting for a bay.
                </p>
              ) : (
                <div className="er-picker-grid" role="radiogroup" aria-label="Unassigned ER patients">
                  {unassignedErPatients.map((p) => {
                    const picked = selectedPatientId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        className={`er-picker-option ${picked ? 'is-selected' : ''}`}
                        onClick={() => setSelectedPatientId(p.id)}
                      >
                        <div className="er-picker-option__top">
                          <strong>{p.name || 'Unknown Patient'}</strong>
                          <span className={`er-pill er-pill--${p.severity === 'Critical' ? 'critical' : p.severity === 'Serious' ? 'warning' : 'success'}`}>
                            {p.severity}
                          </span>
                        </div>
                        <div className="er-picker-option__meta">
                          <span className="mono">{p.id}</span> · {p.emergencyType} · {p.erStatus}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : availableErBeds.length === 0 ? (
              <p className="muted" style={{ textAlign: 'center', padding: '20px 0' }}>
                No Available emergency beds right now. Reserved and Maintenance beds cannot be assigned.
              </p>
            ) : (
              <div className="er-picker-grid" role="radiogroup" aria-label="Available emergency bays">
                {availableErBeds.map((bed) => {
                  const picked = selectedBedId === bed.id;
                  return (
                    <button
                      key={bed.id}
                      type="button"
                      role="radio"
                      aria-checked={picked}
                      className={`er-picker-option ${picked ? 'is-selected' : ''}`}
                      onClick={() => setSelectedBedId(bed.id)}
                    >
                      <div className="er-picker-option__top">
                        <strong className="mono">{bed.id}</strong>
                        <span className="er-pill er-pill--success">Available</span>
                      </div>
                      <div className="er-picker-option__meta">{bed.bayName}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="er-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={isAssignToBayMode ? !selectedPatientId : !selectedBedId}
            >
              <Icon name="bed" size={16} />
              <span>
                {mode === 'change-er-bed' ? 'Confirm Bay Transfer' : 'Confirm Assignment'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
