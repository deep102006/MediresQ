import { useMemo, useState } from 'react';
import PageHeader from '../../../../../components/layout/PageHeader.jsx';
import SectionHeader from '../../../../../components/ui/SectionHeader.jsx';
import StatCard from '../../../../../components/ui/StatCard.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import CategoryOverview from '../components/CategoryOverview.jsx';
import EmergencyBedsSection from '../components/EmergencyBedsSection.jsx';
import RoomBedGrid from '../components/RoomBedGrid.jsx';
import BedDetailDrawer from '../components/BedDetailDrawer.jsx';
import './RoomsBeds.css';

export default function RoomsBeds() {
  const {
    patients,
    rooms,
    erBeds,
    capacity,
    assignBedToPatient,
    dischargePatient,
    markBedMaintenance,
    restoreBedAvailable,
  } = useHospitalData();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [roomTypeFilter, setRoomTypeFilter] = useState('All');
  const [bedStatusFilter, setBedStatusFilter] = useState('All');
  const [erFilter, setErFilter] = useState('All');

  // Drawer & feedback
  const [selectedRef, setSelectedRef] = useState(null); // { isEmergency, roomNumber?, bedId }
  const [feedback, setFeedback] = useState(null);

  // Patients eligible for bed assignment (active Admitted/Emergency without a current bed)
  const eligiblePatients = useMemo(() => {
    return patients.filter(
      (p) => (p.status === 'Admitted' || p.status === 'Emergency') && !p.assignedBedId
    );
  }, [patients]);

  const activeSelection = useMemo(() => {
    if (!selectedRef) return null;
    if (selectedRef.isEmergency) {
      const bed = erBeds.find((b) => b.id === selectedRef.bedId);
      return bed ? { isEmergency: true, room: null, bed } : null;
    }
    const room = rooms.find((r) => r.roomNumber === selectedRef.roomNumber);
    const bed = room?.beds.find((b) => b.id === selectedRef.bedId);
    return room && bed ? { isEmergency: false, room, bed } : null;
  }, [selectedRef, rooms, erBeds]);

  const handleAssignPatient = (selection, patientId) => {
    const res = assignBedToPatient(patientId, {
      isEmergency: selection.isEmergency,
      roomNumber: selection.room?.roomNumber,
      bedId: selection.bed.id,
    });
    setFeedback({ tone: res.ok ? 'success' : 'error', message: res.message });
  };

  const handleDischargeAndRelease = (selection) => {
    const patientId = selection.bed.patientId;
    if (patientId) {
      const res = dischargePatient(patientId);
      setFeedback({ tone: res.ok ? 'success' : 'error', message: res.message });
    } else {
      const res = restoreBedAvailable({
        isEmergency: selection.isEmergency,
        roomNumber: selection.room?.roomNumber,
        bedId: selection.bed.id,
      });
      setFeedback({ tone: res.ok ? 'success' : 'error', message: res.message });
    }
  };

  const handleMarkMaintenance = (selection, note) => {
    const res = markBedMaintenance(
      {
        isEmergency: selection.isEmergency,
        roomNumber: selection.room?.roomNumber,
        bedId: selection.bed.id,
      },
      note
    );
    setFeedback({ tone: res.ok ? 'warning' : 'error', message: res.message });
  };

  const handleRestoreAvailable = (selection) => {
    const res = restoreBedAvailable({
      isEmergency: selection.isEmergency,
      roomNumber: selection.room?.roomNumber,
      bedId: selection.bed.id,
    });
    setFeedback({ tone: res.ok ? 'success' : 'error', message: res.message });
  };

  return (
    <div className="rooms-beds">
      <PageHeader
        eyebrow="Capacity Management"
        title="Rooms & Beds"
        subtitle="Monitor inpatient room categories, individual bed availability, and separate emergency room capacity."
      />

      {feedback && (
        <div className={`rb-feedback rb-feedback--${feedback.tone}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="rb-feedback__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {/* A. Capacity Overview (6 dynamically calculated cards from shared context) */}
      <section className="dashboard-section" aria-label="Hospital bed capacity overview">
        <div className="rb-kpi-grid">
          <StatCard label="Total beds" value={capacity.total} meta={`${capacity.inpatientTotal} inpatient + ${capacity.erTotal} ER`} icon="bed" tone="accent" />
          <StatCard label="Available" value={capacity.available} meta="Ready to assign" icon="check" tone="success" />
          <StatCard label="Occupied" value={capacity.occupied} meta="Assigned to patients" icon="user" tone="info" />
          <StatCard label="Reserved" value={capacity.reserved} meta="Held for intake" icon="clock" tone="warning" />
          <StatCard label="Maintenance" value={capacity.maintenance} meta="Temporarily offline" icon="settings" tone="critical" />
          <StatCard label="Occupancy" value={`${capacity.occupancyPct}%`} meta="Live shared ratio" icon="chart" tone="accent" />
        </div>
      </section>

      {/* B. Room Categories (Premium, Elite, Normal, General) */}
      <section className="dashboard-section" aria-label="Room categories">
        <SectionHeader
          title="Room categories"
          subtitle="Click any category to filter the room directory below · Prices shown are illustrative demo rates"
        />
        <CategoryOverview
          rooms={rooms}
          selectedCategory={categoryFilter}
          onSelectCategory={setCategoryFilter}
        />
      </section>

      {/* C. Separate Emergency Room Beds */}
      <section className="dashboard-section" aria-label="Emergency room beds">
        <SectionHeader
          title="Emergency room capacity"
          subtitle="Managed independently from Premium, Elite, Normal, and General inpatient rooms"
        />
        <EmergencyBedsSection
          erBeds={erBeds}
          erFilter={erFilter}
          onErFilterChange={setErFilter}
          onSelectErBed={(bedId) => setSelectedRef({ isEmergency: true, bedId })}
        />
      </section>

      {/* D. Individual Rooms & Beds Grid */}
      <section className="dashboard-section" aria-label="Individual room and bed management">
        <SectionHeader
          title="Inpatient room & bed directory"
          subtitle="Single-bed and double-bed rooms across all four categories"
        />
        <RoomBedGrid
          rooms={rooms}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          roomTypeFilter={roomTypeFilter}
          onRoomTypeFilterChange={setRoomTypeFilter}
          bedStatusFilter={bedStatusFilter}
          onBedStatusFilterChange={setBedStatusFilter}
          onSelectBed={setSelectedRef}
        />
      </section>

      {/* Slide-over Bed Details & Assignment Drawer */}
      <BedDetailDrawer
        selection={activeSelection}
        eligiblePatients={eligiblePatients}
        onAssignPatient={handleAssignPatient}
        onDischargeAndRelease={handleDischargeAndRelease}
        onMarkMaintenance={handleMarkMaintenance}
        onRestoreAvailable={handleRestoreAvailable}
        onClose={() => setSelectedRef(null)}
      />
    </div>
  );
}
