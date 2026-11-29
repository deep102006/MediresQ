import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { PatientStatusPill } from './PatientDetails.jsx';

const DIRECTORY_FILTERS = ['All', 'Admitted', 'Emergency', 'Discharged', 'Manual Registration'];

export default function PatientDirectory({
  patients,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onSelectPatient,
  onOpenAddModal,
}) {
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesStatus =
        statusFilter === 'All' ||
        p.status === statusFilter ||
        (statusFilter === 'Manual Registration' &&
          (p.status === 'Manual Registration' || p.status === 'Awaiting Verification'));
      const matchesSearch =
        !q || `${p.id} ${p.name} ${p.emergencyRef || ''}`.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [patients, searchTerm, statusFilter]);

  return (
    <Card
      title="Patient Directory"
      subtitle={`Showing ${filtered.length} of ${patients.length} patient records · Click any record for emergency & handover details`}
      flush
      ripple="subtle"
      action={
        <button type="button" className="btn btn--primary" onClick={onOpenAddModal}>
          <Icon name="plus" size={16} />
          <span>Add Patient</span>
        </button>
      }
    >
      <div className="pa-toolbar">
        <label className="pa-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search patient name, Patient ID, or Emergency Ref…"
            aria-label="Search patient directory"
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Filter patients by status">
          {DIRECTORY_FILTERS.map((st) => (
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
              <th>Patient ID</th>
              <th>Patient</th>
              <th>Age / Gender</th>
              <th>Emergency Ref</th>
              <th>Ambulance ID</th>
              <th>Admission Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={7}>
                  No patient records match your current search and filter criteria.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const isManual = p.registrationSource === 'Manual Registration';
                return (
                  <tr
                    key={p.id}
                    className="pa-row"
                    onClick={() => onSelectPatient(p.id)}
                  >
                    <td className="mono">
                      <strong>{p.id}</strong>
                    </td>
                    <td>
                      <div className="pa-cell-stack">
                        <strong>{p.name}</strong>
                        <span
                          className={`pa-source-tag ${
                            isManual ? 'pa-source-tag--manual' : 'pa-source-tag--handover'
                          }`}
                        >
                          {p.registrationSource}
                        </span>
                      </div>
                    </td>
                    <td className="muted">
                      {p.age !== null && p.age !== undefined ? `${p.age}y` : 'Not provided'} ·{' '}
                      {p.gender || 'Not provided'}
                    </td>
                    <td className="mono muted">{p.emergencyRef || 'Not provided'}</td>
                    <td className="mono muted">{p.ambulanceId || 'Not provided'}</td>
                    <td className="muted">{p.admissionDateTime || 'Pending verification'}</td>
                    <td>
                      <PatientStatusPill status={p.status} />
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
