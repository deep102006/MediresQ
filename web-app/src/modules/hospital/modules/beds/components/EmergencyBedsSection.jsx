import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import { BED_STATUSES } from '../data/bedsMock.js';

export function BedStatusPill({ status }) {
  const slug =
    status === 'Available'
      ? 'available'
      : status === 'Occupied'
        ? 'occupied'
        : status === 'Reserved'
          ? 'reserved'
          : 'maintenance';
  return <span className={`rb-pill rb-pill--${slug}`}>{status}</span>;
}

export default function EmergencyBedsSection({
  erBeds,
  erFilter,
  onErFilterChange,
  onSelectErBed,
}) {
  const counts = useMemo(() => {
    return {
      total: erBeds.length,
      available: erBeds.filter((b) => b.status === 'Available').length,
      occupied: erBeds.filter((b) => b.status === 'Occupied').length,
      maintenance: erBeds.filter((b) => b.status === 'Under Maintenance').length,
    };
  }, [erBeds]);

  const filtered = useMemo(() => {
    if (erFilter === 'All') return erBeds;
    return erBeds.filter((b) => b.status === erFilter);
  }, [erBeds, erFilter]);

  return (
    <Card
      className="rb-er-card"
      title="Emergency Room Beds"
      subtitle="Managed separately from inpatient room categories · Critical intake capacity"
      flush
      ripple="subtle"
    >
      <div className="rb-er-summary">
        <div className="rb-er-counts">
          <span className="rb-er-stat-chip">Total ER: {counts.total}</span>
          <span className="rb-er-stat-chip" style={{ color: 'var(--color-success)' }}>
            Available: {counts.available}
          </span>
          <span className="rb-er-stat-chip" style={{ color: 'var(--color-info)' }}>
            Occupied: {counts.occupied}
          </span>
          <span className="rb-er-stat-chip" style={{ color: 'var(--color-critical)' }}>
            Maintenance: {counts.maintenance}
          </span>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter emergency room beds">
          {['All', ...BED_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill ${erFilter === st ? 'is-active' : ''}`}
              onClick={() => onErFilterChange(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rb-empty">No emergency room beds match this filter.</div>
      ) : (
        <div className="rb-er-grid">
          {filtered.map((bed) => {
            const slug =
              bed.status === 'Under Maintenance' ? 'maintenance' : bed.status.toLowerCase();
            return (
              <button
                key={bed.id}
                type="button"
                className={`rb-bed-tile rb-bed-tile--${slug}`}
                onClick={() => onSelectErBed(bed.id)}
              >
                <div className="rb-bed-tile__top">
                  <strong className="mono">{bed.id}</strong>
                  <BedStatusPill status={bed.status} />
                </div>
                <div className="rb-bed-tile__sub">{bed.bayName}</div>
                <div className="rb-bed-tile__sub">
                  {bed.patientName
                    ? bed.patientName
                    : bed.maintenanceNote
                      ? bed.maintenanceNote
                      : 'Ready for emergency intake'}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
