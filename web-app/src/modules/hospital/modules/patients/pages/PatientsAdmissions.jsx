import { useMemo, useState } from 'react';
import PageHeader from '../../../../../components/layout/PageHeader.jsx';
import StatCard from '../../../../../components/ui/StatCard.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import PatientDirectory from '../components/PatientDirectory.jsx';
import AdmissionsView from '../components/AdmissionsView.jsx';
import PatientDetails from '../components/PatientDetails.jsx';
import AddPatientModal from '../components/AddPatientModal.jsx';
import BedAssignmentModal from '../components/BedAssignmentModal.jsx';
import './PatientsAdmissions.css';

export default function PatientsAdmissions() {
  const {
    patients,
    rooms,
    erBeds,
    assignBedToPatient,
    changePatientBed,
    dischargePatient,
    addManualPatient,
    verifyManualPatient,
  } = useHospitalData();

  const [activeTab, setActiveTab] = useState('directory'); // 'directory' | 'admissions'
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [bedModal, setBedModal] = useState(null); // { mode: 'assign' | 'change', patient }
  const [feedback, setFeedback] = useState(null);

  const stats = useMemo(() => {
    const total = patients.length;
    const admitted = patients.filter(
      (p) => p.status === 'Admitted' || p.status === 'Emergency'
    ).length;
    const handoverSynced = patients.filter(
      (p) => p.registrationSource === 'Handover Auto-Sync'
    ).length;
    const discharged = patients.filter((p) => p.status === 'Discharged').length;
    return { total, admitted, handoverSynced, discharged };
  }, [patients]);

  const formalAdmissionsCount = useMemo(
    () =>
      patients.filter((p) => ['Admitted', 'Emergency', 'Discharged'].includes(p.status)).length,
    [patients]
  );

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const handleManualCreate = (data) => {
    const created = addManualPatient(data);
    setAddModalOpen(false);
    setSelectedPatientId(created.id);
    setFeedback({
      tone: 'warning',
      message: `Manual fallback record ${created.id} (${created.name}) created as "Manual Registration" awaiting staff verification.`,
    });
  };

  const handleVerifyManual = (patientId) => {
    verifyManualPatient(patientId);
    setFeedback({
      tone: 'success',
      message: `Patient ${patientId} verified and marked Admitted. You can now assign an available bed.`,
    });
  };

  const handleConfirmBedAction = (patientId, target) => {
    const res =
      bedModal?.mode === 'change'
        ? changePatientBed(patientId, target)
        : assignBedToPatient(patientId, target);

    setBedModal(null);
    setFeedback({
      tone: res.ok ? 'success' : 'warning',
      message: res.message,
    });
  };

  const handleDischarge = (patientId) => {
    const res = dischargePatient(patientId);
    setFeedback({
      tone: res.ok ? 'success' : 'warning',
      message: res.message,
    });
  };

  return (
    <div className="pa-module">
      <PageHeader
        eyebrow="Care Coordination"
        title="Patients & Admissions"
        subtitle="Manage patients received via confirmed emergency handovers, bed assignments, and discharges."
        actions={
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setAddModalOpen(true)}
          >
            <Icon name="plus" size={16} />
            <span>Add Patient</span>
          </button>
        }
      />

      {/* Dynamic Summary Metrics */}
      <section className="dashboard-section" aria-label="Patients and admissions summary">
        <div className="grid grid--stats">
          <StatCard
            label="Total patients"
            value={stats.total}
            meta="Shared directory records"
            icon="user"
            tone="accent"
          />
          <StatCard
            label="Currently admitted"
            value={stats.admitted}
            meta="Admitted & ER care"
            icon="hospital"
            tone="success"
          />
          <StatCard
            label="Emergency handovers"
            value={stats.handoverSynced}
            meta="Synced from confirmed handovers"
            icon="ambulance"
            tone="info"
          />
          <StatCard
            label="Discharged"
            value={stats.discharged}
            meta="Beds released · History kept"
            icon="check"
            tone="neutral"
          />
        </div>
      </section>

      {/* Internal Section Tabs: Patient Directory | Admissions */}
      <div className="pa-tabs" role="tablist" aria-label="Patients and admissions sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'directory'}
          className={`pa-tab ${activeTab === 'directory' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('directory')}
        >
          <Icon name="users" size={16} />
          <span>Patient Directory</span>
          <span className="pa-tab__count">{patients.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'admissions'}
          className={`pa-tab ${activeTab === 'admissions' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('admissions')}
        >
          <Icon name="bed" size={16} />
          <span>Admissions</span>
          <span className="pa-tab__count">{formalAdmissionsCount}</span>
        </button>
      </div>

      {feedback && (
        <div className={`pa-feedback pa-feedback--${feedback.tone}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="pa-feedback__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {activeTab === 'directory' ? (
        <PatientDirectory
          patients={patients}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onSelectPatient={setSelectedPatientId}
          onOpenAddModal={() => setAddModalOpen(true)}
        />
      ) : (
        <AdmissionsView
          patients={patients}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSelectPatient={setSelectedPatientId}
          onOpenAssignBed={(p) => setBedModal({ mode: 'assign', patient: p })}
          onOpenChangeBed={(p) => setBedModal({ mode: 'change', patient: p })}
          onDischargePatient={handleDischarge}
        />
      )}

      {selectedPatient && (
        <PatientDetails
          patient={selectedPatient}
          onVerifyManual={handleVerifyManual}
          onOpenAssignBed={(p) => setBedModal({ mode: 'assign', patient: p })}
          onOpenChangeBed={(p) => setBedModal({ mode: 'change', patient: p })}
          onDischarge={handleDischarge}
          onClose={() => setSelectedPatientId(null)}
        />
      )}

      {addModalOpen && (
        <AddPatientModal
          existingPatients={patients}
          onCreate={handleManualCreate}
          onClose={() => setAddModalOpen(false)}
        />
      )}

      {bedModal && (
        <BedAssignmentModal
          mode={bedModal.mode}
          patient={bedModal.patient}
          rooms={rooms}
          erBeds={erBeds}
          onConfirm={handleConfirmBedAction}
          onClose={() => setBedModal(null)}
        />
      )}
    </div>
  );
}
