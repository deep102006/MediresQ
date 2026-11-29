import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import PageHeader from '../../../components/layout/PageHeader.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import RequestQueue from '../components/RequestQueue.jsx';
import RequestDetails from '../components/RequestDetails.jsx';
import { useHospitalEmergencies } from '../context/HospitalEmergencyContext.jsx';
import './IncomingRequests.css';

const SEVERITY_RANK = { Critical: 0, Serious: 1, Stable: 2 };
const STATUS_RANK = { Pending: 0, Accepted: 1, Rejected: 2 };

export default function IncomingRequests() {
  const outlet = useOutletContext() || {};
  const globalQuery = (outlet.searchQuery || '').trim().toLowerCase();

  const {
    requests,
    erBays,
    erSummary,
    markErChecked,
    acceptRequest,
    declineRequest,
  } = useHospitalEmergencies();

  const [selectedId, setSelectedId] = useState(requests[0]?.id || null);
  const [localSearch, setLocalSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedback, setFeedback] = useState(null);

  // Dynamically computed summary metrics
  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const critical = requests.filter((r) => r.severity === 'Critical').length;
    const accepted = requests.filter((r) => r.status === 'Accepted').length;
    return {
      pending,
      critical,
      accepted,
      total: requests.length,
    };
  }, [requests]);

  // Filtered and severity-prioritized queue
  const filteredRequests = useMemo(() => {
    const localQ = localSearch.trim().toLowerCase();

    return [...requests]
      .filter((r) => {
        const matchesSeverity = severityFilter === 'All' || r.severity === severityFilter;
        const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
        const searchable =
          `${r.id} ${r.patient} ${r.condition} ${r.location} ${r.incomingAmbulance?.id || ''} ${r.incomingAmbulance?.driver || ''}`.toLowerCase();
        const matchesLocal = !localQ || searchable.includes(localQ);
        const matchesGlobal = !globalQuery || searchable.includes(globalQuery);
        return matchesSeverity && matchesStatus && matchesLocal && matchesGlobal;
      })
      .sort((a, b) => {
        const statusDiff = (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9);
        if (statusDiff !== 0) return statusDiff;
        return (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9);
      });
  }, [requests, severityFilter, statusFilter, localSearch, globalQuery]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedId) || null,
    [requests, selectedId]
  );

  const handleAcceptRequest = (requestId, bay) => {
    const result = acceptRequest(requestId, bay);
    if (!result) return;

    setFeedback({
      tone: 'success',
      message: `Request ${requestId} accepted · ${result.bayInfo.id} reserved, ${result.ambulanceId} notified, and case added to Active Emergencies.`,
    });
  };

  const handleDeclineRequest = (requestId, reason) => {
    const redirectMsg = declineRequest(requestId, reason);
    if (!redirectMsg) return;

    setFeedback({
      tone: 'warning',
      message: `Request ${requestId} declined · ${redirectMsg}`,
    });
  };

  const handleResetFilters = () => {
    setLocalSearch('');
    setSeverityFilter('All');
    setStatusFilter('All');
  };

  return (
    <div className="ir-page">
      <PageHeader
        eyebrow="Emergency Operations"
        title="Incoming Requests"
        subtitle="Review arriving ambulance requests, verify ER bay availability, and respond."
        actions={
          <div className="ir-live-badge" aria-label="Live queue demonstration indicator">
            <span className="ir-live-dot" aria-hidden="true" />
            <span>Live Queue</span>
          </div>
        }
      />

      {/* Dynamic Summary Metrics */}
      <section className="dashboard-section" aria-label="Incoming request summary metrics">
        <div className="grid grid--stats">
          <StatCard
            label="Pending requests"
            value={stats.pending}
            meta="Awaiting ER check & response"
            icon="siren"
            tone="warning"
          />
          <StatCard
            label="Critical cases"
            value={stats.critical}
            meta="Highest clinical priority"
            icon="pulse"
            tone="critical"
          />
          <StatCard
            label="Accepted requests"
            value={stats.accepted}
            meta="ER bay reserved · En route"
            icon="check"
            tone="success"
          />
          <StatCard
            label="Total requests"
            value={stats.total}
            meta={`ER ${erSummary.occupiedBays}/${erSummary.totalBays} bays occupied`}
            icon="hospital"
            tone="info"
          />
        </div>
      </section>

      {feedback && (
        <div className={`ir-feedback ir-feedback--${feedback.tone}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="ir-feedback__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {/* Two-Column Triage & Response Workspace (35% / 65%) */}
      <div className="ir-workspace">
        <RequestQueue
          requests={filteredRequests}
          totalCount={requests.length}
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

        <RequestDetails
          request={selectedRequest}
          erBays={erBays}
          erSummary={erSummary}
          onMarkErChecked={markErChecked}
          onAccept={handleAcceptRequest}
          onDecline={handleDeclineRequest}
        />
      </div>
    </div>
  );
}
