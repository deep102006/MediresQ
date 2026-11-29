import Icon from '../../../../../components/ui/Icon.jsx';
import { DecisionPill, SeverityPill } from './HistoryDirectory.jsx';

export default function HistoryDetailDrawer({ record, onClose }) {
  if (!record) return null;

  const ageText = record.age != null ? `${record.age} yrs` : 'Age not provided';
  const genderText = record.gender || 'Gender not provided';
  const symptomsText =
    Array.isArray(record.symptoms) && record.symptoms.length > 0
      ? record.symptoms.join(', ')
      : 'Not recorded';

  return (
    <div className="rh-backdrop" onClick={onClose}>
      <aside
        className="rh-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Historical details for request ${record.id}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rh-drawer__header">
          <div>
            <div className="rh-drawer__eyebrow">
              <span className="mono">{record.id}</span>
              <DecisionPill decision={record.decision} />
              <SeverityPill severity={record.severity} />
              <span className="rh-source-tag">{record.sourceLabel}</span>
            </div>
            <h2 className="rh-drawer__title">{record.patientName || 'Unknown Patient'}</h2>
            <p className="rh-drawer__sub">
              {ageText} · {genderText}
              {record.patientId ? ` · Linked Patient: ${record.patientId}` : ' · No linked admission'}
            </p>
          </div>
          <button
            type="button"
            className="rh-close-btn"
            onClick={onClose}
            aria-label="Close request details"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="rh-drawer__body">
          {/* Request & Patient Overview */}
          <section className="rh-section">
            <h3 className="rh-section__title">Request &amp; Patient Information</h3>
            <div className="rh-info-grid">
              <div className="rh-info-item">
                <span className="rh-info-label">Emergency Type</span>
                <strong>{record.emergencyType || 'Not provided'}</strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Final Case Outcome</span>
                <strong>{record.finalOutcome || 'Not available'}</strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Ambulance Unit</span>
                <strong className="mono">{record.ambulanceId || 'Not provided'}</strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Crew / Vehicle Type</span>
                <strong>
                  {record.ambulanceDriver || record.ambulanceVehicleType
                    ? [record.ambulanceDriver, record.ambulanceVehicleType].filter(Boolean).join(' · ')
                    : 'Not recorded'}
                </strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Incident Location</span>
                <strong>{record.location || 'Not provided'}</strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Contact</span>
                <strong>{record.contact || 'Not provided'}</strong>
              </div>
            </div>

            <div className="rh-note-box">
              <span className="rh-info-label">Reported Symptoms</span>
              <p>{symptomsText}</p>
            </div>

            {record.notes && (
              <div className="rh-note-box">
                <span className="rh-info-label">Original Request / Crew Notes</span>
                <p>{record.notes}</p>
              </div>
            )}
          </section>

          {/* Hospital Decision & Response */}
          <section className="rh-section">
            <h3 className="rh-section__title">Hospital Response &amp; Decision</h3>
            <div className="rh-info-grid">
              <div className="rh-info-item">
                <span className="rh-info-label">Request Received</span>
                <strong>{record.receivedAt || 'Not recorded'}</strong>
              </div>
              <div className="rh-info-item">
                <span className="rh-info-label">Decision Timestamp</span>
                <strong>{record.decisionAt || 'Not recorded'}</strong>
              </div>
            </div>
            <div className="rh-note-box">
              <span className="rh-info-label">
                {record.decision === 'Declined'
                  ? 'Decline Reason'
                  : record.decision === 'Cancelled'
                    ? 'Cancellation Reason'
                    : record.decision === 'Expired'
                      ? 'Expiry Reason'
                      : 'Acceptance & Intake Details'}
              </span>
              <p>{record.decisionReason || 'No reason recorded.'}</p>
            </div>
            {record.ambulanceNotification && (
              <div className="rh-note-box">
                <span className="rh-info-label">Ambulance Notification Logged</span>
                <p>{record.ambulanceNotification}</p>
              </div>
            )}
          </section>

          {/* Chronological Timeline (only recorded events — never fabricated) */}
          <section className="rh-section">
            <h3 className="rh-section__title">Recorded Request Timeline</h3>
            <p className="rh-cell-sub">
              Displays only recorded operational events; unrecorded stages are not fabricated.
            </p>
            {!record.timeline || record.timeline.length === 0 ? (
              <p className="muted">No timeline events recorded for this request.</p>
            ) : (
              <ol className="rh-timeline">
                {record.timeline.map((ev, idx) => (
                  <li key={`${ev.stage}-${idx}`} className="rh-timeline__item">
                    <span className="rh-timeline__dot" aria-hidden="true" />
                    <div className="rh-timeline__content">
                      <div className="rh-timeline__top">
                        <strong>{ev.stage}</strong>
                        <span className="rh-cell-sub mono">
                          {ev.timestamp || 'Timestamp unavailable'}
                        </span>
                      </div>
                      <p className="rh-timeline__note">{ev.detail}</p>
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
