import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';

export function DecisionPill({ decision }) {
  const tone =
    decision === 'Accepted'
      ? 'success'
      : decision === 'Declined'
        ? 'critical'
        : decision === 'Cancelled'
          ? 'warning'
          : 'muted';
  return <span className={`rh-pill rh-pill--${tone}`}>{decision}</span>;
}

export function SeverityPill({ severity }) {
  const tone =
    severity === 'Critical' ? 'critical' : severity === 'Serious' ? 'warning' : 'success';
  return <span className={`rh-pill rh-pill--${tone}`}>{severity || 'Not provided'}</span>;
}

const FILTER_TABS = ['All', 'Accepted', 'Declined', 'Cancelled', 'Expired', 'Completed'];

export default function HistoryDirectory({
  records,
  totalCount,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  severityFilter,
  onSeverityFilterChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onResetFilters,
  onExportCsv,
  onSelectRecord,
}) {
  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'All' ||
    severityFilter !== 'All' ||
    dateFrom !== '' ||
    dateTo !== '';

  return (
    <Card
      title="Historical Request Directory"
      subtitle={`Showing ${records.length} of ${totalCount} historical records · Active emergencies remain accessible in their live modules`}
      flush
      ripple="subtle"
      actions={
        <div className="rh-inline-actions">
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost rh-btn-sm"
              onClick={onResetFilters}
            >
              Reset Filters
            </button>
          )}
          <button
            type="button"
            className="btn btn--primary rh-btn-sm"
            onClick={onExportCsv}
            disabled={records.length === 0}
          >
            <Icon name="download" size={14} />
            <span>Export CSV ({records.length})</span>
          </button>
        </div>
      }
    >
      <div className="rh-toolbar">
        <label className="rh-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search request ID, patient name, or ambulance ID…"
            aria-label="Search historical requests"
          />
        </label>

        <div className="rh-date-filters">
          <label className="rh-date-field">
            <span>From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => onDateFromChange(e.target.value)}
              aria-label="Filter from date"
            />
          </label>
          <label className="rh-date-field">
            <span>To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => onDateToChange(e.target.value)}
              aria-label="Filter to date"
            />
          </label>
          <select
            className="rh-select"
            value={severityFilter}
            onChange={(e) => onSeverityFilterChange(e.target.value)}
            aria-label="Filter by severity"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Serious">Serious</option>
            <option value="Stable">Stable</option>
          </select>
        </div>
      </div>

      <div className="rh-filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by decision or completion">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-pill ${statusFilter === tab ? 'is-active' : ''}`}
              onClick={() => onStatusFilterChange(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Patient</th>
              <th>Emergency Type</th>
              <th>Severity</th>
              <th>Ambulance</th>
              <th>Received</th>
              <th>Decision</th>
              <th>Decision Time</th>
              <th>Final Outcome</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={9}>
                  No historical requests match the current search, date, or status filters.
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr
                  key={r.id}
                  className="rh-row"
                  onClick={() => onSelectRecord(r.id)}
                >
                  <td className="mono">
                    <strong>{r.id}</strong>
                  </td>
                  <td>
                    <div className="rh-cell-stack">
                      <strong>{r.patientName || 'Unknown Patient'}</strong>
                      <span className="rh-cell-sub mono">
                        {r.patientId ? r.patientId : r.sourceLabel}
                      </span>
                    </div>
                  </td>
                  <td>{r.emergencyType || 'Not provided'}</td>
                  <td>
                    <SeverityPill severity={r.severity} />
                  </td>
                  <td className="mono muted">{r.ambulanceId || 'Not provided'}</td>
                  <td className="muted">{r.receivedAt}</td>
                  <td>
                    <DecisionPill decision={r.decision} />
                  </td>
                  <td className="muted">{r.decisionAt}</td>
                  <td>
                    <span className="rh-outcome-text">{r.finalOutcome}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
