import { useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { getDateAlert } from '../data/ambulanceMock.js';

export function VehicleStatusPill({ status }) {
  const tone =
    status === 'Available'
      ? 'success'
      : status === 'En route' || status === 'Transporting' || status === 'On duty'
        ? 'info'
        : status === 'At scene' || status === 'Maintenance'
          ? 'warning'
          : 'neutral';
  return <span className={`amb-pill amb-pill--${tone}`}>{status}</span>;
}

export default function AmbulanceDetails({
  vehicle,
  assignedDriver,
  activeEmergencyRef,
  onEdit,
  onChangeStatus,
  onMarkMaintenance,
  onClose,
}) {
  const [maintOpen, setMaintOpen] = useState(false);
  const [maintDesc, setMaintDesc] = useState('');
  const [nextDue, setNextDue] = useState(vehicle?.nextServiceDue || '');
  const [maintError, setMaintError] = useState('');

  if (!vehicle) return null;

  const isTransporting =
    Boolean(activeEmergencyRef) ||
    vehicle.status === 'Transporting' ||
    vehicle.status === 'En route' ||
    vehicle.status === 'At scene';

  const serviceAlert = getDateAlert(vehicle.nextServiceDue, 21);

  const handleConfirmMaintenance = (e) => {
    e.preventDefault();
    if (!maintDesc.trim()) {
      setMaintError('Please enter a maintenance description.');
      return;
    }
    onMarkMaintenance(vehicle.id, {
      description: maintDesc.trim(),
      nextServiceDue: nextDue || vehicle.nextServiceDue,
    });
    setMaintOpen(false);
    setMaintDesc('');
    setMaintError('');
  };

  return (
    <div className="amb-backdrop" onClick={onClose}>
      <aside
        className="amb-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Vehicle details for ${vehicle.id}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="amb-drawer__header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="amb-drawer__title mono">{vehicle.id}</h2>
              <VehicleStatusPill status={vehicle.effectiveStatus || vehicle.status} />
            </div>
            <p className="amb-drawer__sub">
              {vehicle.manufacturer} {vehicle.model} · {vehicle.registrationNumber}
            </p>
          </div>
          <button type="button" className="amb-close-btn" onClick={onClose} aria-label="Close details">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="amb-drawer__body">
          {activeEmergencyRef && (
            <div className="amb-warn-box">
              Active Emergency Reference: <span className="mono">{activeEmergencyRef.id}</span> (
              {activeEmergencyRef.patient} · {activeEmergencyRef.emergencyStage}). Vehicle cannot be
              marked Available or placed in Maintenance until handover is completed.
            </div>
          )}

          {/* Vehicle Information */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Vehicle &amp; Registration Details</div>
            <div className="amb-info-grid">
              <div className="amb-info-item">
                <div className="amb-info-label">Ambulance ID</div>
                <div className="amb-info-val mono">{vehicle.id}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Registration Number</div>
                <div className="amb-info-val mono">{vehicle.registrationNumber}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Vehicle Type</div>
                <div className="amb-info-val">{vehicle.vehicleType}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Manufacturer &amp; Model</div>
                <div className="amb-info-val">
                  {vehicle.manufacturer} {vehicle.model}
                </div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Purchase / Reg Date</div>
                <div className="amb-info-val">{vehicle.purchaseDate || 'Not recorded'}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Assigned Primary Driver</div>
                <div className="amb-info-val">
                  {assignedDriver
                    ? `${assignedDriver.fullName} (${assignedDriver.id})`
                    : 'Unassigned'}
                </div>
              </div>
              <div className="amb-info-item amb-info-item--full">
                <div className="amb-info-label">Equipment &amp; Capabilities</div>
                <div className="amb-info-val">{vehicle.equipment || 'Not recorded'}</div>
              </div>
            </div>
          </div>

          {/* Operational Status Controls */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Operational Availability</div>
            <div className="amb-action-box">
              <div className="amb-action-row">
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={isTransporting || vehicle.status === 'Available'}
                  onClick={() => onChangeStatus(vehicle.id, 'Available')}
                >
                  Mark Available
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={
                    isTransporting ||
                    vehicle.status === 'Maintenance' ||
                    vehicle.status === 'On duty'
                  }
                  onClick={() => onChangeStatus(vehicle.id, 'On duty')}
                >
                  Mark On Duty
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={isTransporting || vehicle.status === 'Offline'}
                  onClick={() => onChangeStatus(vehicle.id, 'Offline')}
                >
                  Mark Offline
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={isTransporting}
                  onClick={() => setMaintOpen((prev) => !prev)}
                >
                  <Icon name="settings" size={14} />
                  <span>Mark for Maintenance</span>
                </button>
              </div>

              {maintOpen && (
                <form
                  onSubmit={handleConfirmMaintenance}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}
                >
                  <div className="amb-field">
                    <label className="amb-label" htmlFor="maint-desc">
                      Maintenance Description <span className="amb-req">*</span>
                    </label>
                    <textarea
                      id="maint-desc"
                      className="amb-textarea"
                      value={maintDesc}
                      onChange={(e) => {
                        setMaintDesc(e.target.value);
                        if (maintError) setMaintError('');
                      }}
                      placeholder="Describe repair, calibration, or scheduled service…"
                    />
                    {maintError && <span className="amb-error">{maintError}</span>}
                  </div>
                  <div className="amb-field">
                    <label className="amb-label" htmlFor="maint-next-due">
                      Next Service Due Date
                    </label>
                    <input
                      id="maint-next-due"
                      type="date"
                      className="amb-input"
                      value={nextDue}
                      onChange={(e) => setNextDue(e.target.value)}
                    />
                  </div>
                  <div className="amb-action-row">
                    <button type="submit" className="btn btn--primary">
                      Confirm Maintenance Status
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setMaintOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Service Schedule & Maintenance History */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Service Schedule &amp; Maintenance History</div>
            <div className="amb-info-grid">
              <div className="amb-info-item">
                <div className="amb-info-label">Last Service Date</div>
                <div className="amb-info-val">{vehicle.lastServiceDate || 'Not recorded'}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Next Service Due</div>
                <div className="amb-info-val">
                  {vehicle.nextServiceDue || 'Not scheduled'}
                  {serviceAlert && (
                    <span className={`amb-date-flag amb-date-flag--${serviceAlert.level}`}>
                      {serviceAlert.label}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {vehicle.maintenanceHistory && vehicle.maintenanceHistory.length > 0 ? (
              <ul className="amb-history-list">
                {vehicle.maintenanceHistory.map((m) => (
                  <li key={m.id} className="amb-history-item">
                    <div className="amb-history-top">
                      <span>{m.type}</span>
                      <span className="mono muted">{m.date}</span>
                    </div>
                    <div className="muted">{m.description}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                No maintenance records logged yet.
              </p>
            )}
          </div>
        </div>

        <div className="amb-drawer__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onEdit(vehicle)}>
            Edit Vehicle
          </button>
        </div>
      </aside>
    </div>
  );
}
