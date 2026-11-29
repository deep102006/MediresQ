import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';

const SEVERITY_OPTIONS = ['All', 'Critical', 'Serious', 'Stable'];
const STATUS_OPTIONS = ['All', 'Pending', 'Accepted', 'Rejected'];

export function RequestStatusPill({ status }) {
  const slug = (status || 'pending').toLowerCase();
  const label = status === 'Rejected' ? 'Declined' : status;
  return <span className={`ir-status-pill ir-status-pill--${slug}`}>{label}</span>;
}

export default function RequestQueue({
  requests,
  totalCount,
  selectedId,
  onSelect,
  searchTerm,
  onSearchChange,
  globalSearchActive,
  severityFilter,
  onSeverityChange,
  statusFilter,
  onStatusChange,
  onResetFilters,
}) {
  return (
    <Card
      title="Emergency Request Queue"
      subtitle="Incoming ambulances requesting admission"
      flush
      ripple="subtle"
    >
      <div className="ir-queue-controls">
        <label className="ir-search-box">
          <Icon name="search" size={14} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by ID, patient, condition, ambulance…"
            aria-label="Filter incoming emergency requests"
          />
          {searchTerm && (
            <button
              type="button"
              className="ir-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear queue search"
            >
              <Icon name="close" size={11} />
            </button>
          )}
        </label>

        {globalSearchActive && (
          <div className="ir-demo-note">
            <Icon name="search" size={12} />
            <span>Global topbar search is also active.</span>
          </div>
        )}

        <div className="ir-filter-row">
          <div className="ir-filter-group">
            <span className="ir-filter-label">Severity</span>
            <div className="filter-pills" role="group" aria-label="Filter by severity">
              {SEVERITY_OPTIONS.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  className={`filter-pill ${severityFilter === sev ? 'is-active' : ''}`}
                  onClick={() => onSeverityChange(sev)}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div className="ir-filter-group">
            <span className="ir-filter-label">Status</span>
            <div className="filter-pills" role="group" aria-label="Filter by request status">
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? 'is-active' : ''}`}
                  onClick={() => onStatusChange(st)}
                >
                  {st === 'Rejected' ? 'Declined' : st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle partition separating filter controls from the actual request list */}
      <div className="ir-queue-partition" aria-hidden="true">
        <span>Request List</span>
        <span className="ir-queue-partition__count">
          {requests.length} / {totalCount} cases
        </span>
      </div>

      <div className="ir-queue-list" role="listbox" aria-label="Incoming emergency requests">
        {requests.length === 0 ? (
          <div className="ir-empty">
            <Icon name="siren" size={24} />
            <p>No emergency requests match your current search and filter criteria.</p>
            <button type="button" className="btn btn--ghost" onClick={onResetFilters}>
              Reset filters
            </button>
          </div>
        ) : (
          requests.map((req) => {
            const isSelected = req.id === selectedId;
            const isCritical = req.severity === 'Critical';
            return (
              <button
                key={req.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`ir-queue-item ${isCritical ? 'ir-queue-item--critical' : ''} ${
                  isSelected ? 'ir-queue-item--selected' : ''
                }`}
                onClick={() => onSelect(req.id)}
              >
                <div className="ir-queue-item__top">
                  <div className="ir-queue-item__id-row">
                    <span className="mono">{req.id}</span>
                    <span className="muted" style={{ fontSize: '0.72rem' }}>
                      · {req.received}
                    </span>
                  </div>
                  <div className="ir-queue-item__badges">
                    <StatusBadge status={req.severity} />
                    <RequestStatusPill status={req.status} />
                  </div>
                </div>

                <div>
                  <span className="ir-queue-item__patient">{req.patient}</span>
                  {req.age !== null && req.age !== undefined && (
                    <span className="ir-queue-item__age">{req.age} yrs</span>
                  )}
                </div>

                <div className="ir-queue-item__condition">{req.condition}</div>

                <div className="ir-queue-item__meta">
                  <span className="ir-queue-item__meta-chip">
                    <Icon name="ambulance" size={12} />
                    <span className="mono">{req.incomingAmbulance?.id}</span>
                  </span>
                  <span className="ir-queue-item__meta-chip tabular">
                    <Icon name="clock" size={12} />
                    <span>ETA {req.eta}</span>
                  </span>
                  <span className="ir-queue-item__meta-chip">
                    <Icon name="map" size={12} />
                    <span>{req.distance}</span>
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </Card>
  );
}
