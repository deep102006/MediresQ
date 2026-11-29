import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import { TrackingStatusPill } from './TrackedAmbulanceList.jsx';

function InfoVal({ value, mono = false }) {
  if (value === null || value === undefined || value === '') {
    return <div className="lt-info-val lt-info-val--na">Not available</div>;
  }
  return <div className={`lt-info-val ${mono ? 'mono' : ''}`}>{value}</div>;
}

export default function TrackingDetails({ unit, lastUpdated }) {
  if (!unit) {
    return (
      <Card title="Selected Ambulance Details" ripple="subtle">
        <div className="lt-empty">
          <Icon name="ambulance" size={26} />
          <p>Select an ambulance marker on the map or a row in the list to inspect its status and journey.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card
      title="Selected Ambulance Details"
      subtitle="DEMO SIMULATION · Read-only operational snapshot"
      ripple
    >
      <div className="lt-details">
        <div className="lt-details__head">
          <div>
            <div className="lt-details__id">{unit.id}</div>
            <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              {unit.manufacturer} {unit.model}
            </div>
          </div>
          <TrackingStatusPill status={unit.status} />
        </div>

        {/* 1. Vehicle Information */}
        <div className="lt-sec">
          <div className="lt-sec__title">Vehicle Information</div>
          <div className="lt-info-grid">
            <div className="lt-info-item">
              <div className="lt-info-label">Ambulance ID</div>
              <InfoVal value={unit.id} mono />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Registration No.</div>
              <InfoVal value={unit.registrationNumber} mono />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Vehicle Type</div>
              <InfoVal value={unit.vehicleType} />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Operational Status</div>
              <InfoVal value={unit.status} />
            </div>
          </div>
        </div>

        {/* 2. Driver Information (Read-only predefined driver) */}
        <div className="lt-sec">
          <div className="lt-sec__title">Driver Information</div>
          <div className="lt-info-grid">
            <div className="lt-info-item">
              <div className="lt-info-label">Driver Name</div>
              <InfoVal value={unit.driverName} />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Contact</div>
              <InfoVal value={unit.driverPhone} mono={Boolean(unit.driverPhone)} />
            </div>
          </div>
        </div>

        {/* 3. Journey Information */}
        <div className="lt-sec">
          <div className="lt-sec__title">Journey Information</div>
          <div className="lt-info-grid">
            <div className="lt-info-item">
              <div className="lt-info-label">Emergency Request ID</div>
              <InfoVal value={unit.emergencyId} mono={Boolean(unit.emergencyId)} />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Patient Reference</div>
              <InfoVal value={unit.patientName} />
            </div>
            <div className="lt-info-item lt-info-item--full">
              <div className="lt-info-label">Incident Location</div>
              <InfoVal value={unit.incidentLocation} />
            </div>
            <div className="lt-info-item lt-info-item--full">
              <div className="lt-info-label">Hospital Destination</div>
              <InfoVal value={unit.destination} />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Estimated Arrival</div>
              <InfoVal value={unit.eta} mono={Boolean(unit.eta)} />
            </div>
            <div className="lt-info-item">
              <div className="lt-info-label">Last Location Update</div>
              <InfoVal value={unit.isActivelyMoving ? lastUpdated : 'Stationary (demo)'} mono />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
