import { useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { ROOM_CATEGORIES } from '../data/bedsMock.js';
import { BedStatusPill } from './EmergencyBedsSection.jsx';

export default function BedDetailDrawer({
  selection,
  eligiblePatients,
  onAssignPatient,
  onDischargeAndRelease,
  onMarkMaintenance,
  onRestoreAvailable,
  onClose,
}) {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [maintNote, setMaintNote] = useState('');

  if (!selection) return null;

  const { isEmergency, room, bed } = selection;
  const catMeta = !isEmergency ? ROOM_CATEGORIES.find((c) => c.key === room?.category) : null;
  const demoPrice = catMeta
    ? room.roomType === 'Single-bed'
      ? catMeta.singlePriceDemo
      : catMeta.doublePriceDemo
    : 'Emergency Intake Rate (Demo)';

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    onAssignPatient(selection, selectedPatientId);
    setSelectedPatientId('');
  };

  const handleMaintenanceSubmit = (e) => {
    e.preventDefault();
    onMarkMaintenance(selection, maintNote.trim() || 'Routine sanitization and equipment check');
    setMaintNote('');
  };

  return (
    <div className="rb-backdrop" onClick={onClose}>
      <aside
        className="rb-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Bed details for ${bed.id}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rb-drawer__header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="rb-drawer__title mono">
                {isEmergency ? bed.id : `Bed ${bed.id}`}
              </h2>
              <BedStatusPill status={bed.status} />
            </div>
            <p className="rb-drawer__sub">
              {isEmergency
                ? `Emergency Room · ${bed.bayName}`
                : `Room ${room.roomNumber} · ${room.category} (${room.roomType})`}
            </p>
          </div>
          <button type="button" className="rb-close-btn" onClick={onClose} aria-label="Close drawer">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="rb-drawer__body">
          {/* Bed & Room Information */}
          <div className="rb-sec">
            <div className="rb-sec__heading">Bed &amp; Room Information</div>
            <div className="rb-info-grid">
              <div className="rb-info-item">
                <div className="rb-info-label">Bed Identifier</div>
                <div className="rb-info-val mono">{bed.id}</div>
              </div>
              <div className="rb-info-item">
                <div className="rb-info-label">Category / Unit</div>
                <div className="rb-info-val">
                  {isEmergency ? 'Emergency Room (Separate)' : room.category}
                </div>
              </div>
              <div className="rb-info-item">
                <div className="rb-info-label">{isEmergency ? 'ER Bay' : 'Room Type'}</div>
                <div className="rb-info-val">{isEmergency ? bed.bayName : room.roomType}</div>
              </div>
              <div className="rb-info-item">
                <div className="rb-info-label">Demo Pricing</div>
                <div className="rb-info-val mono">{demoPrice}</div>
              </div>
            </div>
          </div>

          {/* Occupied Patient Information */}
          {bed.status === 'Occupied' && (
            <div className="rb-sec">
              <div className="rb-sec__heading">Current Patient Assignment</div>
              <div className="rb-info-grid">
                <div className="rb-info-item">
                  <div className="rb-info-label">Assigned Patient</div>
                  <div className="rb-info-val">{bed.patientName || 'Not provided'}</div>
                </div>
                <div className="rb-info-item">
                  <div className="rb-info-label">Patient ID</div>
                  <div className="rb-info-val mono">{bed.patientId || 'Not provided'}</div>
                </div>
                <div className="rb-info-item">
                  <div className="rb-info-label">Admission Reference</div>
                  <div className="rb-info-val mono">{bed.admissionRef || 'Not provided'}</div>
                </div>
                <div className="rb-info-item">
                  <div className="rb-info-label">Emergency Reference</div>
                  <div className="rb-info-val mono">{bed.emergencyRef || 'Not provided'}</div>
                </div>
              </div>

              <div className="rb-warn-box">
                An occupied bed cannot be marked Available directly. Discharge the patient below to
                release this bed and sync the discharge with Patients &amp; Admissions.
              </div>

              <div className="rb-action-box">
                <div className="rb-action-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onDischargeAndRelease(selection)}
                  >
                    <Icon name="check" size={16} />
                    <span>Discharge Patient &amp; Release Bed</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Available Bed Actions: Assign to Admitted Patient OR Mark Maintenance */}
          {bed.status === 'Available' && (
            <>
              <div className="rb-sec">
                <div className="rb-sec__heading">Assign Bed to Admitted Patient</div>
                <form className="rb-action-box" onSubmit={handleAssignSubmit}>
                  <select
                    className="rb-input"
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    aria-label="Select admitted patient"
                  >
                    <option value="">Select an admitted patient…</option>
                    {eligiblePatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id}) · {p.status}
                        {p.emergencyRef ? ` · ${p.emergencyRef}` : ''}
                      </option>
                    ))}
                  </select>
                  {eligiblePatients.length === 0 && (
                    <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      All active admitted patients already have assigned beds.
                    </span>
                  )}
                  <div className="rb-action-row">
                    <button
                      type="submit"
                      className="btn btn--primary"
                      disabled={!selectedPatientId}
                    >
                      <Icon name="bed" size={15} />
                      <span>Assign Bed (Marks Occupied)</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="rb-sec">
                <div className="rb-sec__heading">Maintenance Control</div>
                <form className="rb-action-box" onSubmit={handleMaintenanceSubmit}>
                  <input
                    type="text"
                    className="rb-input"
                    value={maintNote}
                    onChange={(e) => setMaintNote(e.target.value)}
                    placeholder="Optional maintenance / sanitization note…"
                    aria-label="Maintenance note"
                  />
                  <div className="rb-action-row">
                    <button type="submit" className="btn btn--secondary">
                      <Icon name="settings" size={15} />
                      <span>Mark Under Maintenance</span>
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {/* Reserved Bed Info */}
          {bed.status === 'Reserved' && (
            <div className="rb-sec">
              <div className="rb-sec__heading">Reservation Details</div>
              <div className="rb-warn-box">
                This bed is currently reserved ({bed.patientName || 'Incoming intake'}
                {bed.emergencyRef ? ` · ${bed.emergencyRef}` : ''}) and cannot be assigned to
                another patient while reserved.
              </div>
              <div className="rb-action-box">
                <div className="rb-action-row">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => onRestoreAvailable(selection)}
                  >
                    Release Reservation to Available
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Under Maintenance Actions */}
          {bed.status === 'Under Maintenance' && (
            <div className="rb-sec">
              <div className="rb-sec__heading">Maintenance Status</div>
              <div className="rb-warn-box">
                {bed.maintenanceNote || 'Bed is under maintenance and unavailable for patient assignment.'}
              </div>
              <div className="rb-action-box">
                <div className="rb-action-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => onRestoreAvailable(selection)}
                  >
                    <Icon name="check" size={15} />
                    <span>Restore Bed to Available</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rb-drawer__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
