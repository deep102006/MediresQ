import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { PatientStatusPill } from './PatientDetails.jsx';

export default function AdmissionsView({
  patients,
  searchTerm,
  onSearchChange,
  onSelectPatient,
  onOpenAssignBed,
  onOpenChangeBed,
  onDischargePatient,
}) {
  // Dedicated Admissions view shows formally received/admitted & discharged admission records
  const admittedPatients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return patients
      .filter((p) => ['Admitted', 'Emergency', 'Discharged'].includes(p.status))
      .filter((p) => {
        if (!q) return true;
        return `${p.id} ${p.name} ${p.emergencyRef || ''} ${p.department || ''} ${p.roomBed || ''}`
          .toLowerCase()
          .includes(q);
      });
  }, [patients, searchTerm]);

  return (
    <Card
      title="Hospital Admissions"
      subtitle={`Showing ${admittedPatients.length} admission records · Assign beds, transfer rooms, or discharge patients`}
      flush
      ripple="subtle"
    >
      <div className="pa-toolbar">
        <label className="pa-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search admitted patient, ID, emergency ref, room…"
            aria-label="Search hospital admissions"
          />
        </label>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Patient Name</th>
              <th>Emergency Ref</th>
              <th>Admission Time</th>
              <th>Status</th>
              <th>Room / Bed</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {admittedPatients.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={7}>
                  No admission records match your search.
                </td>
              </tr>
            ) : (
              admittedPatients.map((p) => {
                const isActive = p.status === 'Admitted' || p.status === 'Emergency';
                const hasBed = Boolean(p.assignedBedId);

                return (
                  <tr key={p.id} className="pa-row" onClick={() => onSelectPatient(p.id)}>
                    <td className="mono">
                      <strong>{p.id}</strong>
                    </td>
                    <td>
                      <div className="pa-cell-stack">
                        <strong>{p.name}</strong>
                        <span className="pa-cell-sub">{p.department || 'Not provided'}</span>
                      </div>
                    </td>
                    <td className="mono muted">{p.emergencyRef || 'Not provided'}</td>
                    <td className="muted">
                      <div className="pa-cell-stack">
                        <span>{p.admissionDateTime || 'Not provided'}</span>
                        {p.dischargedAt && (
                          <span className="pa-cell-sub">Discharged {p.dischargedAt}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <PatientStatusPill status={p.status} />
                    </td>
                    <td className="muted">{p.roomBed || 'Unassigned'}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="pa-inline-actions">
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => onSelectPatient(p.id)}
                        >
                          Details
                        </button>
                        {isActive && !hasBed && (
                          <button
                            type="button"
                            className="btn btn--primary pa-btn-sm"
                            onClick={() => onOpenAssignBed(p)}
                          >
                            Assign Bed
                          </button>
                        )}
                        {isActive && hasBed && (
                          <button
                            type="button"
                            className="btn btn--secondary pa-btn-sm"
                            onClick={() => onOpenChangeBed(p)}
                          >
                            Change Bed
                          </button>
                        )}
                        {isActive && (
                          <button
                            type="button"
                            className="btn btn--ghost pa-btn-sm"
                            onClick={() => onDischargePatient(p.id)}
                          >
                            Discharge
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
