import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../../../components/ui/Icon.jsx';
import ThemeToggle from '../../../../components/ui/ThemeToggle.jsx';
import DocumentUpload from '../components/DocumentUpload.jsx';
import {
  REGISTRATION_STATUSES,
  updateHospitalRegistration,
} from '../services/hospitalRegistrationService.js';
import './RegistrationStatus.css';

const ALL_STATUSES = [
  REGISTRATION_STATUSES.PENDING,
  REGISTRATION_STATUSES.UNDER_REVIEW,
  REGISTRATION_STATUSES.INFO_REQUIRED,
  REGISTRATION_STATUSES.APPROVED,
  REGISTRATION_STATUSES.REJECTED,
];

function statusStyleKey(status) {
  if (status === REGISTRATION_STATUSES.UNDER_REVIEW) return 'review';
  if (status === REGISTRATION_STATUSES.INFO_REQUIRED) return 'info-req';
  if (status === REGISTRATION_STATUSES.APPROVED) return 'approved';
  if (status === REGISTRATION_STATUSES.REJECTED) return 'rejected';
  return 'pending';
}

export default function RegistrationStatus() {
  const location = useLocation();
  const state = location.state || {};

  const hospitalName = state.hospitalName || 'Registered Hospital (Preview)';
  const referenceNumber = state.referenceNumber || null;
  const submittedAt =
    state.submittedAt ||
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  const isBackendSubmitted = Boolean(state.backendSubmitted);

  const [status, setStatus] = useState(state.status || REGISTRATION_STATUSES.PENDING);
  const [correctionNote, setCorrectionNote] = useState('');
  const [replacementFile, setReplacementFile] = useState(null);
  const [replacementErr, setReplacementErr] = useState(null);
  const [updateFeedback, setUpdateFeedback] = useState(null);

  const key = statusStyleKey(status);

  const handleCorrectionSubmit = async (e) => {
    e.preventDefault();
    setUpdateFeedback(null);

    if (!correctionNote.trim() && !replacementFile) {
      setUpdateFeedback('Please provide correction notes or attach a replacement document.');
      return;
    }

    const res = await updateHospitalRegistration(referenceNumber || 'UNASSIGNED', {
      note: correctionNote.trim(),
      replacementFileName: replacementFile?.name || null,
    });

    setUpdateFeedback(res.message);
  };

  return (
    <div className="hauth-status" data-section="hospital">
      <header className="hauth-header">
        <Link to="/" className="hauth-brand" aria-label="MediResQ Home">
          <div className="sidebar__logo" aria-hidden="true">
            <Icon name="plus" size={18} strokeWidth={2.8} />
          </div>
          <div>
            <div className="hauth-brand__name">
              <span className="brand-medi">Medi</span>
              <span className="brand-res">Res</span>
              <span className="brand-q">Q</span>
            </div>
            <div className="hauth-brand__tag">Connecting Emergencies. Coordinating Care.</div>
          </div>
        </Link>

        <ThemeToggle showLabel />
      </header>

      <main className="hauth-main">
        <div className="glass-surface ripple-card hauth-card">
          <div className="hauth-status__hero">
            <div className={`hauth-status__icon hauth-status__icon--${key}`} aria-hidden="true">
              <Icon
                name={
                  status === REGISTRATION_STATUSES.REJECTED
                    ? 'close'
                    : status === REGISTRATION_STATUSES.APPROVED ||
                        status === REGISTRATION_STATUSES.PENDING
                      ? 'check'
                      : 'shield'
                }
                size={26}
              />
            </div>

            <div>
              <h1 className="hauth-title">
                {status === REGISTRATION_STATUSES.PENDING
                  ? 'Registration submitted successfully.'
                  : `Registration Status: ${status}`}
              </h1>
              <p className="hauth-subtitle">
                Your hospital registration has been submitted to the MediResQ platform
                administration team. Our team will review your information and supporting
                documents. Dashboard access will be available after approval.
              </p>
            </div>
          </div>

          {!isBackendSubmitted && (
            <div className="hauth-alert" role="status">
              Frontend UI preview mode: No backend registration service is connected yet, so no
              official approval, rejection, or reference number has been issued by a server.
            </div>
          )}

          <div className="hauth-meta-grid">
            <div className="hauth-meta-item">
              <div className="hauth-meta-label">Hospital Name</div>
              <div className="hauth-meta-val">{hospitalName}</div>
            </div>
            <div className="hauth-meta-item">
              <div className="hauth-meta-label">Current Status</div>
              <div>
                <span className={`hauth-status-pill hauth-status-pill--${key}`}>{status}</span>
              </div>
            </div>
            <div className="hauth-meta-item">
              <div className="hauth-meta-label">Registration Reference</div>
              <div className="hauth-meta-val mono">
                {referenceNumber || 'Assigned by backend service'}
              </div>
            </div>
            <div className="hauth-meta-item">
              <div className="hauth-meta-label">Submission Date</div>
              <div className="hauth-meta-val">{submittedAt}</div>
            </div>
          </div>

          {/* Conditional Status Panels */}
          {status === REGISTRATION_STATUSES.INFO_REQUIRED && (
            <form className="hauth-panel hauth-panel--warning" onSubmit={handleCorrectionSubmit}>
              <div className="hauth-panel__title">Reviewer Request — Additional Information Required</div>
              <p className="hauth-panel__body">
                {state.reviewerReason ||
                  'Reviewer feedback will appear here once returned by the MediResQ verification team. Provide clarifications or attach a replacement document below.'}
              </p>

              <textarea
                className="hauth-textarea"
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
                placeholder="Enter clarification or correction details for the platform verification team…"
                aria-label="Correction notes"
              />

              <DocumentUpload
                label="Replacement or Additional Document"
                description="Attach an updated license, certificate, or supporting document."
                file={replacementFile}
                error={replacementErr}
                onSelectFile={(file, err) => {
                  setReplacementFile(file);
                  setReplacementErr(err);
                }}
                onRemoveFile={() => {
                  setReplacementFile(null);
                  setReplacementErr(null);
                }}
              />

              {updateFeedback && <div className="hauth-alert">{updateFeedback}</div>}

              <div>
                <button type="submit" className="btn btn--primary">
                  Submit Corrections
                </button>
              </div>
            </form>
          )}

          {status === REGISTRATION_STATUSES.REJECTED && (
            <div className="hauth-panel hauth-panel--critical">
              <div className="hauth-panel__title">Application Not Approved</div>
              <p className="hauth-panel__body">
                {state.rejectionReason ||
                  'The platform verification team\'s rejection reason will appear here when issued by the backend verification workflow. You may review the requirements and submit a new hospital registration.'}
              </p>
              <div className="hauth-actions">
                <Link to="/hospital/auth/sign-up" className="btn btn--secondary">
                  Start New Registration
                </Link>
              </div>
            </div>
          )}

          {status === REGISTRATION_STATUSES.APPROVED && (
            <div className="hauth-panel">
              <div className="hauth-panel__title">Verification Approved</div>
              <p className="hauth-panel__body">
                Once approved by the platform administration team, sign in with your registered
                administrator credentials to access your hospital&apos;s workspace.
              </p>
              <div className="hauth-actions">
                <Link to="/hospital/auth/sign-in" className="btn btn--primary">
                  <span>Proceed to Hospital Sign In</span>
                  <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          )}

          {/* Explicit Frontend Preview State Switcher (only when no live backend response) */}
          {!isBackendSubmitted && (
            <div className="hauth-preview-bar">
              <span className="hauth-preview-bar__label">
                Preview Lifecycle States (Frontend UI Test Only)
              </span>
              <div className="filter-pills" role="group" aria-label="Preview verification status">
                {ALL_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${status === st ? 'is-active' : ''}`}
                    onClick={() => {
                      setStatus(st);
                      setUpdateFeedback(null);
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="hauth-actions">
            <Link to="/hospital/auth/sign-in" className="btn btn--secondary">
              Go to Sign In
            </Link>
            <Link to="/hospital/auth" className="btn btn--ghost">
              Back to Hospital Portal
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
