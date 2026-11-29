import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { ER_SEVERITIES, ER_STATUSES } from '../../patients/data/patientsMock.js';

const ACTIVE_ER_STATUSES = [
  'Waiting for Assessment',
  'Under Assessment',
  'Awaiting Treatment Bay',
  'Under Treatment',
  'Stabilized',
];

const SEVERITY_ORDER = { Critical: 0, Serious: 1, Stable: 2 };

export function SeverityBadge({ severity }) {
  const tone =
    severity === 'Critical'
      ? 'critical'
      : severity === 'Serious'
        ? 'warning'
        : 'success';
  return <span className={`er-pill er-pill--${tone}`}>{severity || 'Not provided'}</span>;
}

export function ErStatusBadge({ status }) {
  let tone = 'neutral';
  if (status === 'Waiting for Assessment') tone = 'warning';
  else if (status === 'Under Assessment' || status === 'Awaiting Treatment Bay') tone = 'info';
  else if (status === 'Under Treatment') tone = 'accent';
  else if (status === 'Stabilized' || status === 'Admitted to Inpatient Care') tone = 'success';
  else if (status === 'Transferred' || status === 'Discharged') tone = 'muted';

  return <span className={`er-pill er-pill--${tone}`}>{status || 'Not provided'}</span>;
}

export default function ErQueueTable({
  patients,
  searchTerm,
  onSearchChange,
  severityFilter,
  onSeverityFilterChange,
  statusFilter,
  onStatusFilterChange,
  showHistory,
  onToggleHistory,
  onSelectPatient,
  onOpenAssignBay,
}) {
  const queueRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return patients
      .filter((p) => {
        if (showHistory) return true;
        return ACTIVE_ER_STATUSES.includes(p.erStatus) || p.status === 'Emergency';
      })
      .filter((p) => {
        if (severityFilter === 'All') return true;
        return p.severity === severityFilter;
      })
      .filter((p) => {
        if (statusFilter === 'All') return true;
        return p.erStatus === statusFilter;
      })
      .filter((p) => {
        if (!q) return true;
        return `${p.id} ${p.name || ''} ${p.emergencyRef || ''} ${p.ambulanceId || ''} ${p.emergencyType || ''}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        // Priority: active ER cases before completed history, then Critical -> Serious -> Stable
        const aActive = ACTIVE_ER_STATUSES.includes(a.erStatus) ? 0 : 1;
        const bActive = ACTIVE_ER_STATUSES.includes(b.erStatus) ? 0 : 1;
        if (aActive !== bActive) return aActive - bActive;
        const aSev = SEVERITY_ORDER[a.severity] ?? 3;
        const bSev = SEVERITY_ORDER[b.severity] ?? 3;
        return aSev - bSev;
      });
  }, [patients, searchTerm, severityFilter, statusFilter, showHistory]);

  return (
    <Card
      title="Emergency Patient Queue"
      subtitle={`Showing ${queueRecords.length} ${showHistory ? 'total ER & transitioned' : 'active ER'} patients · Auto-populated strictly after confirmed ambulance handover`}
      flush
      ripple="subtle"
      actions={
        <button
          type="button"
          className={`btn ${showHistory ? 'btn--primary' : 'btn--secondary'} er-btn-sm`}
          onClick={onToggleHistory}
        >
          <Icon name="history" size={14} />
          <span>{showHistory ? 'Showing All ER History' : 'Show Transitioned / Discharged'}</span>
        </button>
      }
    >
      <div className="er-toolbar">
        <label className="er-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search patient name, ID, or emergency ref…"
            aria-label="Search emergency patient queue"
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Filter by severity">
          {['All', ...ER_SEVERITIES].map((sev) => (
            <button
              key={sev}
              type="button"
              className={`filter-pill ${severityFilter === sev ? 'is-active' : ''}`}
              onClick={() => onSeverityFilterChange(sev)}
            >
              {sev}
            </button>
          ))}
        </div>

        <label className="er-select-wrap">
          <span className="sr-only">Filter by ER status</span>
          <select
            className="er-select"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter by ER status"
          >
            <option value="All">All ER Statuses</option>
            {ER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Emergency Ref / Ambulance</th>
              <th>Emergency &amp; Symptoms</th>
              <th>Severity</th>
              <th>Handover Time</th>
              <th>ER Status</th>
              <th>Assigned ER Bed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queueRecords.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={8}>
                  No emergency patients match the selected filters.
                </td>
              </tr>
            ) : (
              queueRecords.map((p) => {
                const isCritical = p.severity === 'Critical' && ACTIVE_ER_STATUSES.includes(p.erStatus);
                const isActiveEr = ACTIVE_ER_STATUSES.includes(p.erStatus);
                const ageText = p.age != null ? `${p.age} yrs` : 'Age unknown';
                const genderText = p.gender || 'Gender not provided';
                const symptomsText =
                  Array.isArray(p.symptoms) && p.symptoms.length > 0
                    ? p.symptoms.join(', ')
                    : 'Not provided';

                return (
                  <tr
                    key={p.id}
                    className={`er-row ${isCritical ? 'er-row--critical' : ''}`}
                    onClick={() => onSelectPatient(p.id)}
                  >
                    <td>
                      <div className="er-cell-stack">
                        <strong className="er-patient-name">
                          {p.name || 'Unknown Patient'}
                        </strong>
                        <span className="er-cell-sub mono">
                          {p.id} · {ageText}, {genderText}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="er-cell-stack">
                        <span className="mono">{p.emergencyRef || 'Not provided'}</span>
                        <span className="er-cell-sub mono">
                          {p.ambulanceId ? `Unit ${p.ambulanceId}` : 'Ambulance not provided'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="er-cell-stack">
                        <strong>{p.emergencyType || 'Not provided'}</strong>
                        <span className="er-cell-sub">{symptomsText}</span>
                      </div>
                    </td>
                    <td>
                      <SeverityBadge severity={p.severity} />
                    </td>
                    <td className="muted">{p.handoverDateTime || 'Not provided'}</td>
                    <td>
                      <ErStatusBadge status={p.erStatus} />
                    </td>
                    <td>
                      {p.assignedBedId ? (
                        <span className="mono er-bed-tag">
                          {p.assignedIsEmergency ? p.assignedBedId : p.roomBed}
                        </span>
                      ) : (
                        <span className="muted">Unassigned</span>
                      )}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="er-inline-actions">
                        <button
                          type="button"
                          className="btn btn--ghost er-btn-sm"
                          onClick={() => onSelectPatient(p.id)}
                        >
                          Details
                        </button>
                        {isActiveEr && !p.assignedBedId && (
                          <button
                            type="button"
                            className="btn btn--primary er-btn-sm"
                            onClick={() => onOpenAssignBay(p)}
                          >
                            Assign Bay
                          </button>
                        )}
                      </div>
                    </td>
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
