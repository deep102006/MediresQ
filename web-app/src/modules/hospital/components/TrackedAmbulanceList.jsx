import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';

const STATUS_FILTERS = [
  'All',
  'Available',
  'En route',
  'At scene',
  'Transporting',
  'Maintenance',
  'Offline',
];

export function TrackingStatusPill({ status }) {
  const tone =
    status === 'Available'
      ? 'success'
      : status === 'Transporting'
        ? 'info'
        : status === 'En route'
          ? 'accent'
          : status === 'At scene' || status === 'Maintenance'
            ? 'warning'
            : 'neutral';
  return <span className={`lt-pill lt-pill--${tone}`}>{status}</span>;
}

export default function TrackedAmbulanceList({
  units,
  totalCount,
  selectedUnitId,
  onSelectUnit,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <Card
      title="Tracked Ambulances"
      subtitle={`Showing ${units.length} of ${totalCount} ambulances · Select a row to highlight on map`}
      flush
      ripple="subtle"
    >
      <div className="lt-list-toolbar">
        <label className="lt-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Ambulance ID or driver name…"
            aria-label="Search tracked ambulances"
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Filter tracked ambulances by status">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'is-active' : ''}`}
              onClick={() => onStatusFilterChange(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Ambulance ID</th>
              <th>Driver</th>
              <th>Type</th>
              <th>Status</th>
              <th>Emergency Ref</th>
              <th>Current Location</th>
              <th>Destination</th>
              <th>ETA</th>
            </tr>
          </thead>
          <tbody>
            {units.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={8}>
                  No ambulances match your search and status filter.
                </td>
              </tr>
            ) : (
              units.map((u) => {
                const isSelected = u.id === selectedUnitId;
                return (
                  <tr
                    key={u.id}
                    className={`lt-row ${isSelected ? 'lt-row--selected' : ''}`}
                    onClick={() => onSelectUnit(u.id)}
                  >
                    <td className="mono">
                      <strong>{u.id}</strong>
                    </td>
                    <td>{u.driverName || 'Unassigned'}</td>
                    <td>{u.vehicleType}</td>
                    <td>
                      <TrackingStatusPill status={u.status} />
                    </td>
                    <td className="mono muted">{u.emergencyId || '—'}</td>
                    <td>{u.currentLocation}</td>
                    <td className="muted">{u.destination}</td>
                    <td className="mono tabular">{u.eta || '—'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
