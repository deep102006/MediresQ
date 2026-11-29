import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';

const SEVERITY_OPTIONS = ['All', 'Critical', 'Serious', 'Stable'];
const STATUS_OPTIONS = ['All', 'En route', 'Arrived', 'Handover pending', 'Received'];

export function EmergencyStagePill({ stage }) {
  const normalized = stage || 'En route';
  const slug = normalized.toLowerCase().replace(/\s+/g, '-');
  return <span className={`ae-stage-pill ae-stage-pill--${slug}`}>{normalized}</span>;
}

function QueueItem({ item, isSelected, onSelect }) {
  const isCritical = item.severity === 'Critical';
  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      className={`ae-queue-item ${isCritical ? 'ae-queue-item--critical' : ''} ${
        isSelected ? 'ae-queue-item--selected' : ''
      }`}
      onClick={() => onSelect(item.id)}
    >
      <div className="ae-queue-item__top">
        <span className="mono">{item.id}</span>
        <div className="ae-queue-item__badges">
          <StatusBadge status={item.severity} />
          <EmergencyStagePill stage={item.emergencyStage} />
        </div>
      </div>

      <div className="ae-queue-item__patient">{item.patient}</div>
      <div className="ae-queue-item__condition">{item.condition}</div>

      <div className="ae-queue-item__meta">
        <span className="ae-queue-item__meta-chip">
          <Icon name="ambulance" size={12} />
          <span className="mono">{item.incomingAmbulance?.id || '—'}</span>
          <span>· {item.incomingAmbulance?.driver || 'Unknown crew'}</span>
        </span>
      </div>

      <div className="ae-queue-item__meta">
        <span className="ae-queue-item__meta-chip tabular">
          <Icon name="clock" size={12} />
          <span>
            {item.emergencyStage === 'En route'
              ? `ETA ${item.eta}`
              : item.arrivedAt
                ? `Arrived ${item.arrivedAt}`
                : item.eta}
          </span>
        </span>
        <span className="ae-queue-item__meta-chip">
          <span>Accepted {item.acceptedAt || item.received}</span>
        </span>
      </div>
    </button>
  );
}

export default function EmergencyQueue({
  activeItems,
  completedItems,
  totalAcceptedCount,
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
  const showingReceivedOnly = statusFilter === 'Received';

  return (
    <div>
      <Card
        title="Active Emergency Queue"
        subtitle="Accepted patients in transit & ER intake"
        flush
        ripple="subtle"
      >
        <div className="ae-queue-controls">
          <label className="ae-search-box">
            <Icon name="search" size={14} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search ID, patient, condition, ambulance…"
              aria-label="Filter active emergencies"
            />
            {searchTerm && (
              <button
                type="button"
                className="ae-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                <Icon name="close" size={11} />
              </button>
            )}
          </label>

          {globalSearchActive && (
            <div className="ae-note">
              <Icon name="search" size={12} />
              <span>Global topbar search is also active.</span>
            </div>
          )}

          <div className="ae-filter-row">
            <div className="ae-filter-group">
              <span className="ae-filter-label">Severity</span>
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

            <div className="ae-filter-group">
              <span className="ae-filter-label">Status</span>
              <div className="filter-pills" role="group" aria-label="Filter by lifecycle status">
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${statusFilter === st ? 'is-active' : ''}`}
                    onClick={() => onStatusChange(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ae-partition" aria-hidden="true">
          <span>{showingReceivedOnly ? 'Received Cases' : 'Active Operations'}</span>
          <span className="ae-partition__count">
            {showingReceivedOnly ? completedItems.length : activeItems.length} /{' '}
            {totalAcceptedCount} cases
          </span>
        </div>

        <div className="ae-queue-list" role="listbox" aria-label="Emergency monitoring queue">
          {(showingReceivedOnly ? completedItems : activeItems).length === 0 ? (
            <div className="ae-empty">
              <Icon name="pulse" size={24} />
              <p>
                {showingReceivedOnly
                  ? 'No completed handovers match your filters yet.'
                  : 'No active emergencies match your current filters.'}
              </p>
              <button type="button" className="btn btn--ghost" onClick={onResetFilters}>
                Reset filters
              </button>
            </div>
          ) : (
            (showingReceivedOnly ? completedItems : activeItems).map((item) => (
              <QueueItem
                key={item.id}
                item={item}
                isSelected={item.id === selectedId}
                onSelect={onSelect}
              />
            ))
          )}
        </div>
      </Card>

      {/* Preserved Completed / Received History (never silently deleted) */}
      {!showingReceivedOnly && completedItems.length > 0 && (
        <div className="ae-history-wrap">
          <Card
            title="Completed Handovers (History)"
            subtitle={`${completedItems.length} patient${completedItems.length === 1 ? '' : 's'} received by medical team`}
            flush
            ripple="subtle"
          >
            <div className="ae-queue-list" role="listbox" aria-label="Completed emergency handovers">
              {completedItems.map((item) => (
                <QueueItem
                  key={item.id}
                  item={item}
                  isSelected={item.id === selectedId}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
