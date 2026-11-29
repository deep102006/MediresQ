import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import ErOverviewCards from '../components/ErOverviewCards.jsx';
import ErQueueTable from '../components/ErQueueTable.jsx';
import ErTreatmentBays from '../components/ErTreatmentBays.jsx';
import ErPatientDrawer from '../components/ErPatientDrawer.jsx';
import ErBedSelectModal from '../components/ErBedSelectModal.jsx';
import './EmergencyRoom.css';

export default function EmergencyRoom() {
  const {
    patients,
    rooms,
    erBeds,
    capacity,
    assignBedToPatient,
    changePatientBed,
    releasePatientBed,
    updatePatientTriage,
    updatePatientErStatus,
    admitErPatientToInpatient,
    markBedMaintenance,
    restoreBedAvailable,
  } = useHospitalData();

  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'bays'
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showHistory, setShowHistory] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [bedModal, setBedModal] = useState(null); // { mode, patient?, targetBay? }
  const [feedback, setFeedback] = useState(null); // { tone: 'success' | 'error', text: string }

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const notify = (res) => {
    if (!res) return;
    setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
  };

  const handleConfirmBedModal = (patientId, target) => {
    const res =
      bedModal?.mode === 'change-er-bed'
        ? changePatientBed(patientId, target)
        : assignBedToPatient(patientId, target);
    notify(res);
    if (res.ok) setBedModal(null);
  };

  const handleReleaseFromBayBoard = (bed) => {
    if (!bed?.patientId) return;
    const confirmed = window.confirm(
      `Release ${bed.id} (${bed.bayName}) back to Available? ${bed.patientName}'s operational status will not be changed automatically.`
    );
    if (!confirmed) return;
    notify(releasePatientBed(bed.patientId));
  };

  const handleMarkMaintenance = (bed) => {
    const note = window.prompt(
      `Optional maintenance note for ${bed.id} (${bed.bayName}):`,
      'Sanitization and equipment readiness check'
    );
    if (note === null) return;
    notify(markBedMaintenance({ isEmergency: true, roomNumber: 'ER', bedId: bed.id }, note));
  };

  const handleRestoreAvailable = (bed) => {
    const confirmed = window.confirm(
      `Restore ${bed.id} (${bed.bayName}) from "${bed.status}" to Available?`
    );
    if (!confirmed) return;
    notify(restoreBedAvailable({ isEmergency: true, roomNumber: 'ER', bedId: bed.id }));
  };

  return (
    <div className="emergency-room">
      <header className="er-header">
        <div>
          <h1 className="er-header__title">Emergency Room</h1>
          <p className="er-header__sub">
            Coordinate post-handover emergency triage, 8 shared ER treatment bays, and inpatient
            admissions.
          </p>
        </div>

        <div className="er-header__meta">
          <span className="er-live-badge">
            <span className="er-live-dot" aria-hidden="true" />
            Synced with Shared Hospital Data · {capacity.erAvailable}/{capacity.erTotal} ER Bays
            Available
          </span>
        </div>
      </header>

      {feedback && (
        <div
          className={`er-banner er-banner--${feedback.tone}`}
          role="status"
          aria-live="polite"
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="er-banner__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <ErOverviewCards capacity={capacity} />

      <div className="er-tabs" role="tablist" aria-label="Emergency Room views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'queue'}
          className={`er-tab ${activeTab === 'queue' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('queue')}
        >
          <Icon name="pulse" size={15} />
          <span>Emergency Patient Queue</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bays'}
          className={`er-tab ${activeTab === 'bays' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('bays')}
        >
          <Icon name="hospital" size={15} />
          <span>Treatment Bays ({capacity.erTotal})</span>
        </button>
      </div>

      {activeTab === 'queue' ? (
        <ErQueueTable
          patients={patients}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          severityFilter={severityFilter}
          onSeverityFilterChange={setSeverityFilter}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          showHistory={showHistory}
          onToggleHistory={() => setShowHistory((v) => !v)}
          onSelectPatient={(id) => setSelectedPatientId(id)}
          onOpenAssignBay={(patient) =>
            setBedModal({ mode: 'assign-er-bed', patient })
          }
        />
      ) : (
        <ErTreatmentBays
          erBeds={erBeds}
          onAssignToBay={(bay) =>
            setBedModal({ mode: 'assign-patient-to-bay', targetBay: bay })
          }
          onViewPatient={(patientId) => setSelectedPatientId(patientId)}
          onChangeBayForPatient={(patientId) => {
            const p = patients.find((item) => item.id === patientId);
            if (p) setBedModal({ mode: 'change-er-bed', patient: p });
          }}
          onReleaseBay={handleReleaseFromBayBoard}
          onMarkMaintenance={handleMarkMaintenance}
          onRestoreAvailable={handleRestoreAvailable}
        />
      )}

      <ErPatientDrawer
        patient={selectedPatient}
        rooms={rooms}
        onClose={() => setSelectedPatientId(null)}
        onSaveTriage={(id, data) => notify(updatePatientTriage(id, data))}
        onUpdateErStatus={(id, nextSt, note) => notify(updatePatientErStatus(id, nextSt, note))}
        onOpenAssignBay={(patient) => setBedModal({ mode: 'assign-er-bed', patient })}
        onOpenChangeBay={(patient) => setBedModal({ mode: 'change-er-bed', patient })}
        onReleaseBed={(id) => notify(releasePatientBed(id))}
        onAdmitToInpatient={(id, opts) => notify(admitErPatientToInpatient(id, opts))}
      />

      {bedModal && (
        <ErBedSelectModal
          mode={bedModal.mode}
          patient={bedModal.patient}
          targetBay={bedModal.targetBay}
          erBeds={erBeds}
          patients={patients}
          onConfirmBed={handleConfirmBedModal}
          onClose={() => setBedModal(null)}
        />
      )}
    </div>
  );
}
