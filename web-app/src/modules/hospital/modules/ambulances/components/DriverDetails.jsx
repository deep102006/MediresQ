import Icon from '../../../../../components/ui/Icon.jsx';
import { getDateAlert } from '../data/ambulanceMock.js';

export function DriverStatusPill({ status }) {
  const tone =
    status === 'Available'
      ? 'success'
      : status === 'On duty'
        ? 'info'
        : status === 'On leave'
          ? 'warning'
          : 'neutral';
  return <span className={`amb-pill amb-pill--${tone}`}>{status}</span>;
}

export default function DriverDetails({
  driver,
  assignedVehicle,
  isActivelyTransporting,
  onEdit,
  onUpdateAvailability,
  onDeactivate,
  onClose,
}) {
  if (!driver) return null;

  const licenceAlert = getDateAlert(driver.licenceExpiryDate, 45);
  const isInactive = driver.employmentStatus === 'Inactive';

  return (
    <div className="amb-backdrop" onClick={onClose}>
      <aside
        className="amb-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Driver details for ${driver.fullName}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="amb-drawer__header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="amb-drawer__title">{driver.fullName}</h2>
              <DriverStatusPill status={driver.availability} />
            </div>
            <p className="amb-drawer__sub">
              Employee ID <span className="mono">{driver.id}</span> · {driver.employmentStatus}
            </p>
          </div>
          <button type="button" className="amb-close-btn" onClick={onClose} aria-label="Close details">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="amb-drawer__body">
          {licenceAlert && (
            <div className="amb-warn-box">
              {licenceAlert.level === 'expired'
                ? 'Driving licence expired. Driver cannot be assigned to any new active ambulance duty until renewed.'
                : `Driving licence approaching expiry (${licenceAlert.label}).`}
            </div>
          )}

          {isActivelyTransporting && (
            <div className="amb-warn-box">
              Driver is currently operating an active emergency transport ({assignedVehicle?.id}).
              Availability changes and deactivation are temporarily locked.
            </div>
          )}

          {/* Personal & Contact Info */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Personal &amp; Contact Details</div>
            <div className="amb-info-grid">
              <div className="amb-info-item">
                <div className="amb-info-label">Full Name</div>
                <div className="amb-info-val">{driver.fullName}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Employee ID</div>
                <div className="amb-info-val mono">{driver.id}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Phone Number</div>
                <div className="amb-info-val mono">{driver.phone}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Email</div>
                <div className="amb-info-val">{driver.email || 'Not provided'}</div>
              </div>
              <div className="amb-info-item amb-info-item--full">
                <div className="amb-info-label">Address</div>
                <div className="amb-info-val">{driver.address || 'Not provided'}</div>
              </div>
            </div>
          </div>

          {/* Licence & Employment */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Licence &amp; Employment</div>
            <div className="amb-info-grid">
              <div className="amb-info-item">
                <div className="amb-info-label">Driving Licence Number</div>
                <div className="amb-info-val mono">{driver.licenceNumber}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Licence Expiry</div>
                <div className="amb-info-val">
                  {driver.licenceExpiryDate}
                  {licenceAlert && (
                    <span className={`amb-date-flag amb-date-flag--${licenceAlert.level}`}>
                      {licenceAlert.label}
                    </span>
                  )}
                </div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Licence Issue Date</div>
                <div className="amb-info-val">{driver.licenceIssueDate || 'Not recorded'}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Joining Date</div>
                <div className="amb-info-val">{driver.joiningDate || 'Not recorded'}</div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Assigned Vehicle</div>
                <div className="amb-info-val">
                  {assignedVehicle ? (
                    <>
                      <span className="mono">{assignedVehicle.id}</span> ·{' '}
                      {assignedVehicle.vehicleType}
                    </>
                  ) : (
                    'Unassigned'
                  )}
                </div>
              </div>
              <div className="amb-info-item">
                <div className="amb-info-label">Employment Status</div>
                <div className="amb-info-val">{driver.employmentStatus}</div>
              </div>
            </div>
          </div>

          {/* Availability & Deactivation Controls */}
          {!isInactive && (
            <div className="amb-sec">
              <div className="amb-sec__heading">Availability &amp; Status Actions</div>
              <div className="amb-action-box">
                <div className="amb-action-row">
                  {['Available', 'On duty', 'Off duty', 'On leave'].map((av) => (
                    <button
                      key={av}
                      type="button"
                      className={`btn ${
                        driver.availability === av ? 'btn--primary' : 'btn--secondary'
                      }`}
                      disabled={isActivelyTransporting || driver.availability === av}
                      onClick={() => onUpdateAvailability(driver.id, av)}
                    >
                      {av}
                    </button>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={isActivelyTransporting}
                    onClick={() => onDeactivate(driver.id)}
                  >
                    Deactivate Driver (Preserves History)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Assignment History (Preserved — never deleted) */}
          <div className="amb-sec">
            <div className="amb-sec__heading">Assignment History</div>
            {driver.assignmentHistory && driver.assignmentHistory.length > 0 ? (
              <ul className="amb-history-list">
                {driver.assignmentHistory.map((h) => (
                  <li key={h.id} className="amb-history-item">
                    <div className="amb-history-top">
                      <span className="mono">{h.ambulanceId}</span>
                      <span className="muted">
                        {h.startDate} → {h.endDate || 'Present'}
                      </span>
                    </div>
                    <div className="muted">{h.note}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                No historical ambulance assignments recorded yet.
              </p>
            )}
          </div>
        </div>

        <div className="amb-drawer__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onEdit(driver)}>
            Edit Driver
          </button>
        </div>
      </aside>
    </div>
  );
}
