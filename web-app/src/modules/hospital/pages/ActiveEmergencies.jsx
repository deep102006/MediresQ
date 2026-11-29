import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import PageHeader from '../../../components/layout/PageHeader.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import EmergencyQueue from '../components/EmergencyQueue.jsx';
import EmergencyDetails from '../components/EmergencyDetails.jsx';
import { useHospitalEmergencies } from '../context/HospitalEmergencyContext.jsx';
import './ActiveEmergencies.css';

const SEVERITY_RANK = { Critical: 0, Serious: 1, Stable: 2 };
const STAGE_RANK = { 'En route': 0, Arrived: 1, 'Handover pending': 2, Received: 3 };

export default function ActiveEmergencies() {
  const outlet = useOutletContext() || {};
  const globalQuery = (outlet.searchQuery || '').trim().toLowerCase();

  const {
    requests,
    erSummary,
    markArrived,
    startHandover,
    completeHandover,
    updatePreparation,
  } = useHospitalEmergencies();

  // Only Accepted requests appear in Active Emergencies (never Pending or Declined/Rejected)
  const acceptedCases = useMemo(
    () =>
      requests
        .filter((r) => r.status === 'Accepted')
        .map((r) => ({
          ...r,
          emergencyStage: r.emergencyStage || 'En route',
        })),
    [requests]
  );

  const [selectedId, setSelectedId] = useState(null);
  const [localSearch, setLocalSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedback, setFeedback] = useState(null);

  // Dynamically computed summary cards
  const stats = useMemo(() => {
    const operational = acceptedCases.filter((c) => c.emergencyStage !== 'Received');
    const critical = operational.filter((c) => c.severity === 'Critical').length;
    const enRoute = operational.filter((c) => c.emergencyStage === 'En route').length;
    const arrived = operational.filter(
      (c) => c.emergencyStage === 'Arrived' || c.emergencyStage === 'Handover pending'
    ).length;

    return {
      activeCases: operational.length,
      criticalCases: critical,
      enRoute,
      arrived,
    };
  }, [acceptedCases]);

  // Apply search and filters
  const filteredCases = useMemo(() => {
    const localQ = localSearch.trim().toLowerCase();

    return [...acceptedCases]
      .filter((c) => {
        const matchesSeverity = severityFilter === 'All' || c.severity === severityFilter;
        const matchesStatus = statusFilter === 'All' || c.emergencyStage === statusFilter;
        const searchable =
          `${c.id} ${c.patient} ${c.condition} ${c.location} ${c.incomingAmbulance?.id || ''} ${c.incomingAmbulance?.driver || ''}`.toLowerCase();
        const matchesLocal = !localQ || searchable.includes(localQ);
        const matchesGlobal = !globalQuery || searchable.includes(globalQuery);
        return matchesSeverity && matchesStatus && matchesLocal && matchesGlobal;
      })
      .sort((a, b) => {
        const sevDiff = (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9);
        if (sevDiff !== 0) return sevDiff;
        return (STAGE_RANK[a.emergencyStage] ?? 9) - (STAGE_RANK[b.emergencyStage] ?? 9);
      });
  }, [acceptedCases, severityFilter, statusFilter, localSearch, globalQuery]);

  const activeItems = useMemo(
    () => filteredCases.filter((c) => c.emergencyStage !== 'Received'),
    [filteredCases]
  );

  const completedItems = useMemo(
    () => filteredCases.filter((c) => c.emergencyStage === 'Received'),
    [filteredCases]
  );

  // Keep selected item synchronized with visible search/filter results
  useEffect(() => {
    const visiblePool = statusFilter === 'Received' ? completedItems : [...activeItems, ...completedItems];
    if (visiblePool.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !visiblePool.some((item) => item.id === selectedId)) {
      setSelectedId(visiblePool[0].id);
    }
  }, [activeItems, completedItems, statusFilter, selectedId]);

  const selectedEmergency = useMemo(
    () => acceptedCases.find((c) => c.id === selectedId) || null,
    [acceptedCases, selectedId]
  );

  const handleMarkArrived = (id) => {
    const arrivedTime = markArrived(id);
    setFeedback({
      tone: 'info',
      message: `Arrival confirmed for ${id} at ${arrivedTime}. Ready for patient handover.`,
    });
  };

  const handleStartHandover = (id) => {
    startHandover(id);
    setFeedback({
      tone: 'info',
      message: `Handover initiated for ${id}. Awaiting final confirmation from ER medical team.`,
    });
  };

  const handleCompleteHandover = (id) => {
    const handoverTime = completeHandover(id);
    setFeedback({
      tone: 'success',
      message: `Patient handover completed for ${id} at ${handoverTime}. Case moved to Completed Handovers history.`,
    });
  };

  const handleUpdatePreparation = (id, updates) => {
    updatePreparation(id, updates);
    if (updates.status) {
      setFeedback({
        tone: 'info',
        message: `Hospital preparation for ${id} updated to "${updates.status}".`,
      });
    }
  };

  const handleResetFilters = () => {
    setLocalSearch('');
    setSeverityFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="active-emergencies">
      <PageHeader
        eyebrow="Emergency Operations"
        title="Active Emergencies"
        subtitle="Monitor incoming emergency patients, ambulance arrivals and hospital readiness."
        actions={
          <div className="ae-live-badge" aria-label="Operations monitoring status">
            <span className="ae-live-dot" aria-hidden="true" />
            <span>Operations Centre</span>
          </div>
        }
      />

      {/* Dynamic Summary Metrics */}
      <section className="dashboard-section" aria-label="Active emergencies summary metrics">
        <div className="grid grid--stats">
          <StatCard
            label="Active cases"
            value={stats.activeCases}
            meta="Accepted & in progress"
            icon="pulse"
            tone="accent"
          />
          <StatCard
            label="Critical cases"
            value={stats.criticalCases}
            meta="Priority active triage"
            icon="siren"
            tone="critical"
          />
          <StatCard
            label="Ambulances en route"
            value={stats.enRoute}
            meta="Transporting to hospital"
            icon="ambulance"
            tone="info"
          />
          <StatCard
            label="Patients arrived"
            value={stats.arrived}
            meta="At hospital / handover pending"
            icon="hospital"
            tone="success"
          />
        </div>
      </section>

      {feedback && (
        <div className={`ae-feedback ae-feedback--${feedback.tone}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="ae-feedback__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {/* Two-Column Monitoring Workspace */}
      <div className="ae-workspace">
        <EmergencyQueue
          activeItems={activeItems}
          completedItems={completedItems}
          totalAcceptedCount={acceptedCases.length}
          selectedId={selectedId}
          onSelect={setSelectedId}
          searchTerm={localSearch}
          onSearchChange={setLocalSearch}
          globalSearchActive={Boolean(globalQuery)}
          severityFilter={severityFilter}
          onSeverityChange={setSeverityFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
        />

        <EmergencyDetails
          emergency={selectedEmergency}
          erSummary={erSummary}
          onMarkArrived={handleMarkArrived}
          onStartHandover={handleStartHandover}
          onCompleteHandover={handleCompleteHandover}
          onUpdatePreparation={handleUpdatePreparation}
        />
      </div>
    </div>
  );
}
