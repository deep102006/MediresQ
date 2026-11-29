import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../../../components/layout/PageHeader.jsx';
import StatCard from '../../../components/ui/StatCard.jsx';
import { useHospitalEmergencies } from '../context/HospitalEmergencyContext.jsx';
import {
  initialVehicles,
  initialDrivers,
} from '../modules/ambulances/data/ambulanceMock.js';
import {
  HOSPITAL_NODE,
  DEMO_ROUTES,
  PARKED_SLOTS,
} from '../data/trackingMock.js';
import TrackingMap from '../components/TrackingMap.jsx';
import TrackedAmbulanceList from '../components/TrackedAmbulanceList.jsx';
import TrackingDetails from '../components/TrackingDetails.jsx';
import './LiveTracking.css';

const AMBULANCE_STORAGE_KEY = 'mediresq-ambulances-module-v1';

function readVehiclesAndDrivers() {
  try {
    const raw = localStorage.getItem(AMBULANCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.vehicles) && Array.isArray(parsed.drivers)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial mock records
  }
  return { vehicles: initialVehicles, drivers: initialDrivers };
}

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function interpolateOnWaypoints(waypoints, progress) {
  if (!waypoints || waypoints.length === 0) {
    return { x: HOSPITAL_NODE.x, y: HOSPITAL_NODE.y, label: HOSPITAL_NODE.shortName };
  }
  if (waypoints.length === 1) return waypoints[0];

  const clamped = Math.max(0, Math.min(1, progress));
  const scaled = clamped * (waypoints.length - 1);
  const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const a = waypoints[idx];
  const b = waypoints[idx + 1];

  return {
    x: Math.round(a.x + (b.x - a.x) * localT),
    y: Math.round(a.y + (b.y - a.y) * localT),
    label: localT < 0.5 ? a.label : b.label,
  };
}

export default function LiveTracking() {
  const { requests } = useHospitalEmergencies();
  const { vehicles, drivers } = useMemo(() => readVehiclesAndDrivers(), []);

  const [selectedUnitId, setSelectedUnitId] = useState('AMB-03');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Lightweight demo simulation tick (moves only actively transporting/en-route units)
  const [simTick, setSimTick] = useState(0);
  const [isSimRunning, setIsSimRunning] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(formatTimeNow);

  useEffect(() => {
    if (!isSimRunning) return undefined;
    const timer = setInterval(() => {
      setSimTick((t) => t + 1);
      setLastUpdated(formatTimeNow());
    }, 2500);
    return () => clearInterval(timer);
  }, [isSimRunning]);

  const driversById = useMemo(() => {
    const map = {};
    for (const d of drivers) map[d.id] = d;
    return map;
  }, [drivers]);

  // Only Accepted (non-Declined) active emergencies appear as active journeys
  const activeEmergencyByAmbulanceId = useMemo(() => {
    const map = {};
    for (const r of requests) {
      if (
        r.status === 'Accepted' &&
        r.emergencyStage !== 'Received' &&
        r.incomingAmbulance?.id
      ) {
        map[r.incomingAmbulance.id] = r;
      }
    }
    return map;
  }, [requests]);

  // Build unified tracked ambulance units from Module 03 + Module 02 read-only data
  const trackedUnits = useMemo(() => {
    let parkedCursor = 0;

    return vehicles.map((v) => {
      const driver = v.assignedDriverId ? driversById[v.assignedDriverId] : null;
      const activeCase = activeEmergencyByAmbulanceId[v.id] || null;
      const routeInfo = DEMO_ROUTES[v.id] || null;

      // Resolve operational status cleanly
      let status = v.status;
      if (activeCase) {
        status = activeCase.emergencyStage === 'En route' ? 'Transporting' : 'At scene';
      } else if (v.status === 'On duty') {
        status = 'Available';
      }

      // Only En route / Transporting vehicles move in the demo simulation
      const isStationaryStatus =
        status === 'Available' ||
        status === 'Maintenance' ||
        status === 'Offline' ||
        status === 'At scene';

      const isActivelyMoving = !isStationaryStatus && Boolean(routeInfo?.waypoints?.length > 1);

      let position;
      let currentLocation;
      let destination = HOSPITAL_NODE.name;
      let eta = null;
      let routePath = null;

      if (isActivelyMoving) {
        // Gentle cyclic progress along predefined schematic route (0.15 -> 0.88)
        const rawProgress = ((simTick * 0.08) + (v.id.charCodeAt(v.id.length - 1) % 5) * 0.14) % 0.78;
        const progress = 0.14 + rawProgress;
        const pt = interpolateOnWaypoints(routeInfo.waypoints, progress);
        position = { x: pt.x, y: pt.y };
        currentLocation = `${pt.label} (simulated)`;
        routePath = routeInfo.waypoints.map((w) => `${w.x},${w.y}`).join(' ');

        const baseMin = parseInt(activeCase?.eta, 10) || routeInfo.baseEtaMin || 10;
        const remainingMin = Math.max(1, Math.round(baseMin * (1 - progress * 0.75)));
        eta = `${remainingMin} min`;
      } else if (status === 'At scene' && routeInfo?.incidentPoint) {
        position = routeInfo.incidentPoint;
        currentLocation = activeCase?.location || routeInfo.zone;
        eta = activeCase?.arrivedAt ? `Arrived (${activeCase.arrivedAt})` : 'At hospital / scene';
        routePath = routeInfo.waypoints.map((w) => `${w.x},${w.y}`).join(' ');
      } else {
        const slot = PARKED_SLOTS[parkedCursor % PARKED_SLOTS.length];
        parkedCursor += 1;
        position = { x: slot.x, y: slot.y };
        currentLocation =
          status === 'Maintenance' ? 'Hospital Maintenance Workshop' : slot.label;
        destination = status === 'Available' ? 'Standby at Hospital Hub' : 'Out of service';
        eta = null;
      }

      return {
        id: v.id,
        registrationNumber: v.registrationNumber,
        vehicleType: v.vehicleType,
        manufacturer: v.manufacturer,
        model: v.model,
        status,
        driverName: driver?.fullName || activeCase?.incomingAmbulance?.driver || null,
        driverPhone: driver?.phone || null,
        emergencyId: activeCase?.id || null,
        patientName: activeCase?.patient || null,
        incidentLocation: activeCase?.location || (isActivelyMoving ? routeInfo?.zone : null),
        currentLocation,
        destination,
        eta,
        position,
        routePath,
        isActivelyMoving,
      };
    });
  }, [vehicles, driversById, activeEmergencyByAmbulanceId, simTick]);

  // Active accepted incident markers for the map (declined requests excluded)
  const mapIncidents = useMemo(() => {
    return Object.values(activeEmergencyByAmbulanceId)
      .map((r) => {
        const ambId = r.incomingAmbulance?.id;
        const route = ambId ? DEMO_ROUTES[ambId] : null;
        if (!route?.incidentPoint) return null;
        return {
          id: r.id,
          patient: r.patient,
          condition: r.condition,
          severity: r.severity,
          location: r.location,
          emergencyStage: r.emergencyStage || 'En route',
          ambulanceId: ambId,
          x: route.incidentPoint.x,
          y: route.incidentPoint.y,
        };
      })
      .filter(Boolean);
  }, [activeEmergencyByAmbulanceId]);

  // Dynamically computed summary cards
  const stats = useMemo(() => {
    return {
      total: trackedUnits.length,
      enRoute: trackedUnits.filter((u) => u.status === 'En route').length,
      atScene: trackedUnits.filter((u) => u.status === 'At scene').length,
      transporting: trackedUnits.filter((u) => u.status === 'Transporting').length,
    };
  }, [trackedUnits]);

  // Filtered ambulance list
  const filteredUnits = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return trackedUnits.filter((u) => {
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchesSearch =
        !q || `${u.id} ${u.driverName || ''} ${u.registrationNumber}`.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [trackedUnits, searchTerm, statusFilter]);

  const selectedUnit = useMemo(
    () => trackedUnits.find((u) => u.id === selectedUnitId) || trackedUnits[0] || null,
    [trackedUnits, selectedUnitId]
  );

  return (
    <div className="live-tracking">
      <PageHeader
        eyebrow="Emergency Operations"
        title="Live Tracking"
        subtitle="Monitor ambulance movements, emergency assignments and estimated arrivals."
        actions={
          <div className="lt-sim-badge" aria-label="Tracking simulation mode indicator">
            <span
              className={`lt-sim-dot ${isSimRunning ? 'lt-sim-dot--active' : ''}`}
              aria-hidden="true"
            />
            <span>DEMO SIMULATION · No Live GPS</span>
          </div>
        }
      />

      {/* Dynamic Summary Metrics */}
      <section className="dashboard-section" aria-label="Live tracking summary">
        <div className="grid grid--stats">
          <StatCard
            label="Total tracked ambulances"
            value={stats.total}
            meta="Synced with Vehicle Directory"
            icon="ambulance"
            tone="accent"
          />
          <StatCard
            label="En route"
            value={stats.enRoute}
            meta="Dispatched toward scene"
            icon="map"
            tone="info"
          />
          <StatCard
            label="At scene"
            value={stats.atScene}
            meta="On-site / arrived for handover"
            icon="siren"
            tone="warning"
          />
          <StatCard
            label="Transporting patients"
            value={stats.transporting}
            meta="Inbound to hospital"
            icon="pulse"
            tone="success"
          />
        </div>
      </section>

      {/* Primary Focus: Prominent Map + Selected Ambulance Details */}
      <div className="lt-top-grid">
        <TrackingMap
          units={trackedUnits}
          incidents={mapIncidents}
          selectedUnitId={selectedUnit?.id}
          onSelectUnit={setSelectedUnitId}
          isSimRunning={isSimRunning}
          onToggleSim={() => setIsSimRunning((prev) => !prev)}
          lastUpdated={lastUpdated}
        />

        <TrackingDetails unit={selectedUnit} lastUpdated={lastUpdated} />
      </div>

      {/* Separate Readable Tracked Ambulance List */}
      <TrackedAmbulanceList
        units={filteredUnits}
        totalCount={trackedUnits.length}
        selectedUnitId={selectedUnit?.id}
        onSelectUnit={setSelectedUnitId}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
    </div>
  );
}
