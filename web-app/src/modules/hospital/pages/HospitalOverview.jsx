import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import PageHeader from '../../../components/layout/PageHeader.jsx';
import SectionHeader from '../../../components/ui/SectionHeader.jsx';
import Card from '../../../components/ui/Card.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import DataTable from '../../../components/ui/DataTable.jsx';
import CapacityBar from '../../../components/ui/CapacityBar.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import BarChart from '../../../components/charts/BarChart.jsx';
import DonutChart from '../../../components/charts/DonutChart.jsx';
import AreaTrendChart from '../../../components/charts/AreaTrendChart.jsx';
import { useHospitalData } from '../context/HospitalDataContext.jsx';
import { useHospitalEmergencies } from '../context/HospitalEmergencyContext.jsx';
import { hospitalInfo, hospitalStats as s, ambulances } from '../../../data/hospitalMock.js';

const requestColumns = [
  { key: 'id', label: 'Request', render: (r) => <span className="mono">{r.id}</span> },
  { key: 'patient', label: 'Patient', render: (r) => <strong>{r.patient}</strong> },
  { key: 'condition', label: 'Condition' },
  { key: 'severity', label: 'Severity', render: (r) => <StatusBadge status={r.severity} /> },
  {
    key: 'eta',
    label: 'ETA',
    render: (r) => (
      <span className="tabular">
        {r.eta} <span className="muted">· {r.distance}</span>
      </span>
    ),
  },
  { key: 'received', label: 'Received', render: (r) => <span className="muted">{r.received}</span> },
];

const ambulanceColumns = [
  { key: 'id', label: 'Unit', render: (r) => <span className="mono">{r.id}</span> },
  { key: 'driver', label: 'Crew', render: (r) => <strong>{r.driver}</strong> },
  { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'case', label: 'Case', render: (r) => <span className="mono muted">{r.case}</span> },
  { key: 'eta', label: 'ETA', render: (r) => <span className="muted tabular">{r.eta}</span> },
];

export default function HospitalOverview() {
  const outlet = useOutletContext() || {};
  const query = (outlet.searchQuery || '').trim().toLowerCase();
  const [severityFilter, setSeverityFilter] = useState('All');

  // Shared live demo data synchronized with Rooms & Beds, Patients & Admissions, and Emergencies
  const { patients, capacity } = useHospitalData();
  const { requests } = useHospitalEmergencies();

  const pendingIncoming = useMemo(
    () => requests.filter((r) => r.status === 'Pending'),
    [requests]
  );

  const activeEmergenciesCount = useMemo(
    () =>
      requests.filter((r) => r.status === 'Accepted' && r.emergencyStage !== 'Received').length,
    [requests]
  );

  const filteredRequests = useMemo(() => {
    return pendingIncoming.filter((r) => {
      const matchesSeverity = severityFilter === 'All' || r.severity === severityFilter;
      const matchesQuery =
        !query ||
        `${r.id} ${r.patient} ${r.condition} ${r.severity}`.toLowerCase().includes(query);
      return matchesSeverity && matchesQuery;
    });
  }, [pendingIncoming, severityFilter, query]);

  const filteredAmbulances = useMemo(() => {
    if (!query) return ambulances;
    return ambulances.filter((a) =>
      `${a.id} ${a.driver} ${a.status} ${a.case}`.toLowerCase().includes(query)
    );
  }, [query]);

  const bedBarData = useMemo(() => {
    const categories = [
      ...capacity.categoryBreakdown,
      {
        category: 'ER',
        occupied: capacity.erOccupied,
        total: capacity.erTotal,
        available: capacity.erAvailable,
      },
    ];
    return categories.map((b) => {
      const pct = b.total > 0 ? Math.round((b.occupied / b.total) * 100) : 0;
      return {
        label: b.category,
        meta: `${pct}% occupied (${b.occupied}/${b.total} · ${b.available} available)`,
        values: [
          { key: 'occupied', label: 'Occupied', value: b.occupied, color: 'var(--chart-primary)' },
          { key: 'available', label: 'Available', value: b.available, color: 'var(--chart-tertiary)' },
        ],
      };
    });
  }, [capacity]);

  const bedDonutSegments = [
    { label: 'Occupied beds', value: capacity.occupied, color: 'var(--chart-primary)' },
    { label: 'Available beds', value: capacity.available, color: 'var(--chart-tertiary)' },
    { label: 'Reserved', value: capacity.reserved, color: 'var(--color-warning)' },
    { label: 'Maintenance', value: capacity.maintenance, color: 'var(--color-critical)' },
  ];

  const fleetDonutSegments = [
    { label: 'Available units', value: s.ambulancesAvailable, color: 'var(--chart-tertiary)' },
    {
      label: 'Dispatched / Offline',
      value: Math.max(0, s.ambulancesTotal - s.ambulancesAvailable),
      color: 'var(--chart-quaternary)',
    },
  ];

  const etaPoints = useMemo(() => {
    return [...pendingIncoming]
      .sort((a, b) => parseInt(a.eta, 10) - parseInt(b.eta, 10))
      .map((r) => ({
        label: r.id,
        value: parseInt(r.eta, 10) || 0,
        detail: `${r.patient} · ${r.distance} (${r.severity})`,
      }));
  }, [pendingIncoming]);

  const recentAdmissions = useMemo(
    () =>
      patients
        .filter((p) => p.status === 'Admitted' || p.status === 'Emergency')
        .slice(0, 4),
    [patients]
  );

  return (
    <>
      <PageHeader
        eyebrow="Hospital Administration"
        title="Hospital overview"
        subtitle={`${hospitalInfo.name} · ${hospitalInfo.city}`}
        actions={
          <Link to="/hospital/requests" className="btn btn--emergency">
            <Icon name="siren" size={16} />
            <span>View incoming requests</span>
          </Link>
        }
      />

      {/* Section 1: Key Operational Metrics (Synchronized with shared hospital data) */}
      <section className="dashboard-section" aria-label="Key operational metrics">
        <div className="grid grid--stats">
          <StatCard
            label="Incoming requests"
            value={pendingIncoming.length}
            meta="Awaiting acceptance"
            icon="siren"
            tone="critical"
          />
          <StatCard
            label="Active emergencies"
            value={activeEmergenciesCount}
            meta="In progress right now"
            icon="pulse"
            tone="warning"
          />
          <StatCard
            label="Available beds"
            value={`${capacity.available}/${capacity.total}`}
            meta={`${capacity.occupancyPct}% occupied · ${capacity.reserved} reserved`}
            icon="bed"
            tone="success"
          />
          <StatCard
            label="Ambulances available"
            value={`${s.ambulancesAvailable}/${s.ambulancesTotal}`}
            meta={`ER ${capacity.erOccupied}/${capacity.erTotal} occupied · ${capacity.erAvailable} free`}
            icon="ambulance"
            tone="info"
          />
        </div>
      </section>

      {/* Section 2: Emergency Coordination */}
      <section className="dashboard-section" aria-label="Emergency coordination">
        <SectionHeader
          title="Emergency coordination"
          subtitle="Live incoming triage queue and arrival window profile"
        />
        <div className="grid grid--2-1">
          <Card
            title="Incoming emergency requests"
            subtitle="Newest first"
            flush
            action={
              <>
                <div className="filter-pills" role="group" aria-label="Filter by severity">
                  {['All', 'Critical', 'Serious'].map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      className={`filter-pill ${severityFilter === sev ? 'is-active' : ''}`}
                      onClick={() => setSeverityFilter(sev)}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
                <Link to="/hospital/requests" className="btn btn--ghost">
                  See all
                </Link>
              </>
            }
          >
            <DataTable
              columns={requestColumns}
              rows={filteredRequests}
              emptyText="No emergency requests match your current filter."
            />
          </Card>

          <Card
            title="Incoming arrival ETAs"
            subtitle="Estimated minutes to hospital by active request"
            ripple
          >
            <AreaTrendChart
              points={etaPoints}
              unit=" min"
              color="var(--chart-primary)"
              ariaLabel="Incoming emergency request ETA comparison"
            />
          </Card>
        </div>
      </section>

      {/* Section 3: Bed Availability & Occupancy Analytics */}
      <section className="dashboard-section" aria-label="Bed occupancy and capacity">
        <SectionHeader
          title="Bed availability & occupancy"
          subtitle="Synchronized with Rooms & Beds inventory and Emergency Room capacity"
          action={
            <Link to="/hospital/beds" className="btn btn--ghost">
              Manage rooms &amp; beds
            </Link>
          }
        />
        <div className="grid grid--2-1">
          <Card
            title="Occupancy by room category"
            subtitle="Occupied vs. available beds across wards and ER"
            ripple
          >
            <BarChart
              data={bedBarData}
              legend={[
                { key: 'occupied', label: 'Occupied', color: 'var(--chart-primary)' },
                { key: 'available', label: 'Available', color: 'var(--chart-tertiary)' },
              ]}
              ariaLabel="Bed occupancy by room category"
            />
          </Card>

          <Card
            title="Overall bed capacity"
            subtitle={`${capacity.occupancyPct}% total occupancy (${capacity.occupied}/${capacity.total} beds)`}
            ripple
          >
            <DonutChart
              segments={bedDonutSegments}
              centerValue={capacity.available}
              centerLabel="Beds free"
              ariaLabel="Overall hospital bed occupancy"
            />
          </Card>
        </div>

        <Card title="Room & ER capacity details" subtitle="Detailed occupancy per category">
          <div className="capacity">
            {capacity.categoryBreakdown.map((b) => (
              <CapacityBar key={b.category} label={b.category} used={b.occupied} total={b.total} />
            ))}
            <CapacityBar label="Emergency room" used={capacity.erOccupied} total={capacity.erTotal} />
          </div>
        </Card>
      </section>

      {/* Section 4: Ambulance Fleet & Recent Admissions */}
      <section className="dashboard-section" aria-label="Ambulance fleet and recent admissions">
        <SectionHeader
          title="Fleet & patient flow"
          subtitle="Active ambulance units and latest hospital admissions"
        />
        <div className="grid grid--2-1">
          <Card
            title="Ambulance fleet"
            subtitle="Tracked response units"
            flush
            action={
              <Link to="/hospital/ambulances" className="btn btn--ghost">
                Manage fleet
              </Link>
            }
          >
            <DataTable
              columns={ambulanceColumns}
              rows={filteredAmbulances}
              emptyText="No ambulance units match your search."
            />
          </Card>

          <div className="grid" style={{ gap: 'var(--space-5)' }}>
            <Card title="Fleet availability" subtitle={`${s.ambulancesTotal} total units`} ripple>
              <DonutChart
                segments={fleetDonutSegments}
                centerValue={`${s.ambulancesAvailable}/${s.ambulancesTotal}`}
                centerLabel="Ready now"
                ariaLabel="Ambulance fleet availability"
              />
            </Card>

            <Card
              title="Recent admissions"
              subtitle={`${recentAdmissions.length} active admissions shown`}
              flush
              action={
                <Link to="/hospital/patients" className="btn btn--ghost">
                  All patients
                </Link>
              }
            >
              <ul className="list">
                {recentAdmissions.map((a) => (
                  <li className="list__item" key={a.id}>
                    <div className="avatar">{a.name[0]}</div>
                    <div className="list__main">
                      <div className="list__title">{a.name}</div>
                      <div className="list__meta">{a.roomBed || 'Awaiting bed assignment'}</div>
                    </div>
                    <span className="list__meta mono">
                      {a.admissionDateTime ? a.admissionDateTime.split('·').pop().trim() : '—'}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
