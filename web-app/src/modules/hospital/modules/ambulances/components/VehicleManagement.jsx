import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import StatCard from '../../../../../components/ui/StatCard.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import {
  VEHICLE_TYPES,
  VEHICLE_STATUSES,
  getDateAlert,
} from '../data/ambulanceMock.js';
import { VehicleStatusPill } from './AmbulanceDetails.jsx';

export default function VehicleManagement({
  vehicles,
  driversById,
  activeEmergencyByVehicleId,
  searchTerm,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  onSelectVehicle,
  onAddVehicle,
}) {
  const stats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter((v) => v.effectiveStatus === 'Available').length;
    const onDuty = vehicles.filter((v) =>
      ['On duty', 'En route', 'At scene', 'Transporting'].includes(v.effectiveStatus)
    ).length;
    const unavailable = vehicles.filter((v) =>
      ['Maintenance', 'Offline'].includes(v.effectiveStatus)
    ).length;
    return { total, available, onDuty, unavailable };
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesType = typeFilter === 'All' || v.vehicleType === typeFilter;
      const matchesStatus = statusFilter === 'All' || v.effectiveStatus === statusFilter;
      const matchesSearch =
        !q ||
        `${v.id} ${v.registrationNumber} ${v.manufacturer} ${v.model}`
          .toLowerCase()
          .includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [vehicles, searchTerm, typeFilter, statusFilter]);

  return (
    <>
      <section className="dashboard-section" aria-label="Vehicle Operations summary">
        <div className="grid grid--stats">
          <StatCard
            label="Total ambulances"
            value={stats.total}
            meta="Registered hospital vehicles"
            icon="ambulance"
            tone="accent"
          />
          <StatCard
            label="Available"
            value={stats.available}
            meta="Ready for immediate dispatch"
            icon="check"
            tone="success"
          />
          <StatCard
            label="On duty"
            value={stats.onDuty}
            meta="Active, en route or transporting"
            icon="pulse"
            tone="info"
          />
          <StatCard
            label="Unavailable"
            value={stats.unavailable}
            meta="Maintenance or offline"
            icon="settings"
            tone="warning"
          />
        </div>
      </section>

      <Card
        title="Vehicle Directory"
        subtitle={`Showing ${filteredVehicles.length} of ${vehicles.length} vehicles · Click a row to view full details & maintenance`}
        flush
        ripple="subtle"
        action={
          <button type="button" className="btn btn--primary" onClick={onAddVehicle}>
            <Icon name="plus" size={16} />
            <span>Add Ambulance</span>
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
                placeholder="Search Ambulance ID or registration…"
                aria-label="Search vehicles"
              />
            </label>

            <select
              className="amb-select"
              value={typeFilter}
              onChange={(e) => onTypeFilterChange(e.target.value)}
              aria-label="Filter by vehicle type"
            >
              <option value="All">All Vehicle Types</option>
              {VEHICLE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.value}
                </option>
              ))}
            </select>

            <select
              className="amb-select"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              aria-label="Filter by operational status"
            >
              <option value="All">All Statuses</option>
              {VEHICLE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ambulance</th>
                <th>Type</th>
                <th>Model</th>
                <th>Assigned Driver</th>
                <th>Status</th>
                <th>Last Service</th>
                <th>Next Service Due</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td className="table__empty" colSpan={7}>
                    No ambulances match your current filters.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => {
                  const driver = v.assignedDriverId ? driversById[v.assignedDriverId] : null;
                  const activeCase = activeEmergencyByVehicleId[v.id];
                  const serviceAlert = getDateAlert(v.nextServiceDue, 21);

                  return (
                    <tr
                      key={v.id}
                      className="amb-table-row"
                      onClick={() => onSelectVehicle(v.id)}
                    >
                      <td>
                        <div className="amb-vehicle-cell">
                          <strong className="mono">{v.id}</strong>
                          <span className="amb-vehicle-sub mono">{v.registrationNumber}</span>
                        </div>
                      </td>
                      <td>
                        <strong>{v.vehicleType}</strong>
                      </td>
                      <td>
                        <div className="amb-vehicle-cell">
                          <span>{v.model}</span>
                          <span className="amb-vehicle-sub">{v.manufacturer}</span>
                        </div>
                      </td>
                      <td>
                        {driver ? (
                          <div className="amb-vehicle-cell">
                            <span>{driver.fullName}</span>
                            <span className="amb-vehicle-sub mono">{driver.id}</span>
                          </div>
                        ) : (
                          <span className="muted">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <div className="amb-vehicle-cell">
                          <VehicleStatusPill status={v.effectiveStatus} />
                          {activeCase && (
                            <span className="amb-case-tag">Case {activeCase.id}</span>
                          )}
                        </div>
                      </td>
                      <td className="muted">{v.lastServiceDate || '—'}</td>
                      <td>
                        <span className="muted">{v.nextServiceDue || '—'}</span>
                        {serviceAlert && (
                          <span className={`amb-date-flag amb-date-flag--${serviceAlert.level}`}>
                            {serviceAlert.label}
                          </span>
                        )}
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
