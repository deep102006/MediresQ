import { useState } from 'react';
import Card from '../../../components/ui/Card.jsx';
import Icon from '../../../components/ui/Icon.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import { HOSPITAL_NODE, MAP_ZONES } from '../data/trackingMock.js';

function getMarkerColor(status) {
  if (status === 'Transporting') return 'var(--color-info)';
  if (status === 'En route') return 'var(--color-accent)';
  if (status === 'At scene') return 'var(--color-warning)';
  if (status === 'Available') return 'var(--color-success)';
  return 'var(--color-neutral)';
}

export default function TrackingMap({
  units,
  incidents,
  selectedUnitId,
  onSelectUnit,
  isSimRunning,
  onToggleSim,
  lastUpdated,
}) {
  const [zoom, setZoom] = useState(1);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const handleZoomIn = () => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleZoomReset = () => setZoom(1);

  return (
    <Card
      title="Ambulance Operations Map"
      subtitle="DEMO SIMULATION · Schematic corridor positions (not connected to live GPS telemetry)"
      flush
      ripple="subtle"
    >
      <div className="lt-map-toolbar">
        <span>
          Last simulated update: <strong className="mono">{lastUpdated}</strong>
        </span>

        <div className="lt-map-controls">
          <button
            type="button"
            className="lt-zoom-btn"
            onClick={onToggleSim}
            aria-label={isSimRunning ? 'Pause demo simulation' : 'Resume demo simulation'}
          >
            <span>{isSimRunning ? 'Pause Simulation' : 'Resume Simulation'}</span>
          </button>
          <button
            type="button"
            className="lt-zoom-btn"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            title="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            className="lt-zoom-btn"
            onClick={handleZoomReset}
            aria-label="Reset map zoom"
            title="Reset zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="lt-zoom-btn"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            title="Zoom in"
          >
            +
          </button>
        </div>
      </div>

      <div className="lt-map-viewport">
        <svg
          className="lt-map-svg"
          viewBox="0 0 1000 560"
          style={{ transform: `scale(${zoom})` }}
          role="img"
          aria-label="Simulated ambulance tracking schematic map"
          onClick={() => setSelectedIncident(null)}
        >
          {/* Stylized schematic city corridors */}
          <g aria-hidden="true">
            <path className="lt-road lt-road--major" d="M 80 130 Q 430 140 880 120" />
            <path className="lt-road lt-road--major" d="M 110 420 Q 490 300 900 410" />
            <path className="lt-road lt-road--major" d="M 500 40 L 500 520" />
            <path className="lt-road" d="M 220 60 L 260 510" />
            <path className="lt-road" d="M 760 55 L 810 500" />
            <path className="lt-road" d="M 150 280 L 890 280" />
          </g>

          {/* Zone Labels */}
          {MAP_ZONES.map((z) => (
            <text key={z.id} className="lt-zone-label" x={z.x} y={z.y} textAnchor="middle">
              {z.label}
            </text>
          ))}

          {/* Active Route Lines */}
          {units.map((u) => {
            if (!u.routePath || !u.isActivelyMoving) return null;
            const isSelected = u.id === selectedUnitId;
            return (
              <polyline
                key={`route-${u.id}`}
                points={u.routePath}
                stroke={getMarkerColor(u.status)}
                className={`lt-route-line ${isSelected ? 'lt-route-line--selected' : ''}`}
              />
            );
          })}

          {/* Hospital Hub Marker */}
          <g transform={`translate(${HOSPITAL_NODE.x}, ${HOSPITAL_NODE.y})`}>
            <circle r="24" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="2" />
            <circle r="14" fill="var(--color-accent)" />
            <path d="M -5 0 H 5 M 0 -5 V 5" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
            <text className="lt-marker-label" y="38" textAnchor="middle">
              {HOSPITAL_NODE.shortName}
            </text>
          </g>

          {/* Active Emergency Incident Markers */}
          {incidents.map((inc) => (
            <g
              key={inc.id}
              className="lt-marker"
              transform={`translate(${inc.x}, ${inc.y})`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIncident(inc);
                if (inc.ambulanceId) onSelectUnit(inc.ambulanceId);
              }}
            >
              <circle
                r="13"
                fill="var(--color-critical-soft)"
                stroke="var(--color-critical)"
                strokeWidth="2"
              />
              <circle r="5" fill="var(--color-critical)" />
              <text className="lt-marker-label" y="-18" textAnchor="middle">
                {inc.id}
              </text>
            </g>
          ))}

          {/* Ambulance Markers */}
          {units.map((u) => {
            const isSelected = u.id === selectedUnitId;
            const color = getMarkerColor(u.status);
            return (
              <g
                key={u.id}
                className="lt-marker"
                transform={`translate(${u.position.x}, ${u.position.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIncident(null);
                  onSelectUnit(u.id);
                }}
              >
                {isSelected && (
                  <circle
                    r="21"
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                )}
                <circle
                  r={isSelected ? 13 : 10.5}
                  fill={color}
                  stroke="var(--color-surface-solid)"
                  strokeWidth="2.5"
                />
                <text className="lt-marker-label" y={isSelected ? 27 : 23} textAnchor="middle">
                  {u.id}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Incident Click Overlay */}
        {selectedIncident && (
          <div className="lt-incident-callout" role="region" aria-label="Selected incident details">
            <div className="lt-incident-callout__top">
              <strong className="mono">{selectedIncident.id}</strong>
              <StatusBadge status={selectedIncident.severity} />
            </div>
            <div>
              <strong>{selectedIncident.patient}</strong> · {selectedIncident.condition}
            </div>
            <div className="muted">Location: {selectedIncident.location}</div>
            <div className="muted">
              Ambulance: <span className="mono">{selectedIncident.ambulanceId || 'Not available'}</span>{' '}
              · Stage: {selectedIncident.emergencyStage}
            </div>
            <div>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setSelectedIncident(null)}
              >
                <Icon name="close" size={12} />
                <span>Close</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Clear Map Legend */}
      <div className="lt-legend" aria-label="Map legend">
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-accent)' }} />
          Hospital / En route
        </span>
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-critical)' }} />
          Active Incident
        </span>
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-info)' }} />
          Transporting
        </span>
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-warning)' }} />
          At scene
        </span>
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-success)' }} />
          Available
        </span>
        <span className="lt-legend__item">
          <span className="lt-legend__dot" style={{ background: 'var(--color-neutral)' }} />
          Maintenance / Offline
        </span>
      </div>
    </Card>
  );
}
