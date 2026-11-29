import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import StatCard from '../../../../../components/ui/StatCard.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { DRIVER_AVAILABILITIES, getDateAlert } from '../data/ambulanceMock.js';
import { DriverStatusPill } from './DriverDetails.jsx';

export default function DriverManagement({
  drivers,
  vehicleByDriverId,
  searchTerm,
  onSearchChange,
  availabilityFilter,
  onAvailabilityFilterChange,
  onSelectDriver,
  onAddDriver,
}) {
  const stats = useMemo(() => {
    const total = drivers.length;
    const available = drivers.filter((d) => d.availability === 'Available').length;
    const onDuty = drivers.filter((d) => d.availability === 'On duty').length;
    const offDuty = drivers.filter((d) =>
      ['Off duty', 'On leave', 'Inactive'].includes(d.availability)
    ).length;
    return { total, available, onDuty, offDuty };
  }, [drivers]);

  const filteredDrivers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return drivers.filter((d) => {
      const matchesAvail =
        availabilityFilter === 'All' || d.availability === availabilityFilter;
      const matchesSearch =
        !q ||
        `${d.fullName} ${d.id} ${d.phone} ${d.licenceNumber}`.toLowerCase().includes(q);
      return matchesAvail && matchesSearch;
    });
  }, [drivers, searchTerm, availabilityFilter]);

  return (
    <>
      <section className="dashboard-section" aria-label="Driver directory summary">
        <div className="grid grid--stats">
          <StatCard
            label="Total drivers"
            value={stats.total}
            meta="Registered ambulance crew"
            icon="users"
            tone="accent"
          />
          <StatCard
            label="Available drivers"
            value={stats.available}
            meta="Ready for assignment"
            icon="check"
            tone="success"
          />
          <StatCard
            label="On duty"
            value={stats.onDuty}
            meta="Currently assigned to vehicles"
            icon="ambulance"
            tone="info"
          />
          <StatCard
            label="Off duty"
            value={stats.offDuty}
            meta="Off duty, on leave or inactive"
            icon="clock"
            tone="neutral"
          />
        </div>
      </section>

      <Card
        title="Driver Directory"
        subtitle={`Showing ${filteredDrivers.length} of ${drivers.length} drivers · Click a driver to view licence details & history`}
        flush
        ripple="subtle"
        action={
          <button type="button" className="btn btn--primary" onClick={onAddDriver}>
            <Icon name="plus" size={16} />
            <span>Add Driver</span>
          </button>
        }
      >
        <div className="amb-toolbar">
          <div className="amb-toolbar__left">
            <label className="amb-search">
              <Icon name="search" size={15} />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search name, Employee ID, phone, licence…"
                aria-label="Search drivers"
              />
            </label>

            <div className="filter-pills" role="group" aria-label="Filter drivers by availability">
              {['All', ...DRIVER_AVAILABILITIES].map((av) => (
                <button
                  key={av}
                  type="button"
                  className={`filter-pill ${availabilityFilter === av ? 'is-active' : ''}`}
                  onClick={() => onAvailabilityFilterChange(av)}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Driver</th>
                <th>Phone</th>
                <th>Licence Number</th>
                <th>Licence Expiry</th>
                <th>Assigned Vehicle</th>
                <th>Employment</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td className="table__empty" colSpan={7}>
                    No drivers match your current search and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((d) => {
                  const initials = d.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();
                  const assignedVehicle = vehicleByDriverId[d.id] || null;
                  const licAlert = getDateAlert(d.licenceExpiryDate, 45);

                  return (
                    <tr
                      key={d.id}
                      className="amb-table-row"
                      onClick={() => onSelectDriver(d.id)}
                    >
                      <td>
                        <div className="amb-driver-cell">
                          <div className="avatar" aria-hidden="true">
                            {initials}
                          </div>
                          <div className="amb-vehicle-cell">
                            <strong>{d.fullName}</strong>
                            <span className="amb-vehicle-sub mono">{d.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="mono muted">{d.phone}</td>
                      <td className="mono">{d.licenceNumber}</td>
                      <td>
                        <span className="muted">{d.licenceExpiryDate}</span>
                        {licAlert && (
                          <span className={`amb-date-flag amb-date-flag--${licAlert.level}`}>
                            {licAlert.label}
                          </span>
                        )}
                      </td>
                      <td>
                        {assignedVehicle ? (
                          <span className="mono">{assignedVehicle.id}</span>
                        ) : (
                          <span className="muted">Unassigned</span>
                        )}
                      </td>
                      <td>{d.employmentStatus}</td>
                      <td>
                        <DriverStatusPill status={d.availability} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
