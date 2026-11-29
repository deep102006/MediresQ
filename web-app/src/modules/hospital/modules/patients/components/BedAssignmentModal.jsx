import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { ROOM_CATEGORIES } from '../../beds/data/bedsMock.js';

export default function BedAssignmentModal({
  mode = 'assign', // 'assign' | 'change'
  patient,
  rooms,
  erBeds,
  onConfirm,
  onClose,
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedBed, setSelectedBed] = useState(null); // { isEmergency, roomNumber, bedId }

  // Only Available beds can be selected
  const availableOptions = useMemo(() => {
    const inpatient = rooms.flatMap((r) =>
      r.beds
        .filter((b) => b.status === 'Available')
        .map((b) => ({
          isEmergency: false,
          roomNumber: r.roomNumber,
          category: r.category,
          roomType: r.roomType,
          bedId: b.id,
        }))
    );

    const emergency = erBeds
      .filter((b) => b.status === 'Available')
      .map((b) => ({
        isEmergency: true,
        roomNumber: 'ER',
        category: 'Emergency Room',
        roomType: b.bayName,
        bedId: b.id,
      }));

    const all = [...inpatient, ...emergency];
    if (categoryFilter === 'All') return all;
    return all.filter((o) => o.category === categoryFilter);
  }, [rooms, erBeds, categoryFilter]);

  if (!patient) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!selectedBed) return;
    onConfirm(patient.id, selectedBed);
  };

  return (
    <div className="pa-backdrop pa-backdrop--center" onClick={onClose}>
      <div
        className="pa-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'change' ? 'Change Assigned Bed' : 'Assign Bed'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pa-modal__header">
          <div>
            <h2 className="pa-modal__title">
              {mode === 'change' ? 'Change Patient Bed' : 'Assign Available Bed'}
            </h2>
            <p className="pa-modal__sub">
              Patient: <strong>{patient.name}</strong> (<span className="mono">{patient.id}</span>)
              {patient.assignedBedId ? ` · Currently in ${patient.roomBed}` : ''}
            </p>
          </div>
          <button type="button" className="pa-close-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleConfirm} style={{ display: 'contents' }}>
          <div className="pa-modal__body">
            {mode === 'change' && (
              <div className="pa-warn-box">
                Moving this patient will automatically release{' '}
                <strong className="mono">{patient.assignedBedId}</strong> back to Available and mark
                the newly selected bed as Occupied.
              </div>
            )}

            <div className="filter-pills" role="group" aria-label="Filter available beds by category">
              {['All', ...ROOM_CATEGORIES.map((c) => c.key), 'Emergency Room'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${categoryFilter === cat ? 'is-active' : ''}`}
                  onClick={() => {
                    setCategoryFilter(cat);
                    setSelectedBed(null);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {availableOptions.length === 0 ? (
              <p className="muted" style={{ textAlign: 'center', padding: '24px 0' }}>
                No available beds in this category right now.
              </p>
            ) : (
              <div className="pa-bed-picker" role="radiogroup" aria-label="Available beds">
                {availableOptions.map((opt) => {
                  const isPicked = selectedBed?.bedId === opt.bedId;
                  return (
                    <button
                      key={opt.bedId}
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      className={`pa-bed-option ${isPicked ? 'is-selected' : ''}`}
                      onClick={() => setSelectedBed(opt)}
                    >
                      <div className="pa-bed-option__top">
                        <strong className="mono">
                          {opt.isEmergency ? opt.bedId : `Bed ${opt.bedId}`}
                        </strong>
                        <span className="pa-pill pa-pill--success">Available</span>
                      </div>
                      <div className="pa-bed-option__meta">
                        {opt.isEmergency
                          ? `Emergency Room · ${opt.roomType}`
                          : `Room ${opt.roomNumber} · ${opt.category} · ${opt.roomType}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pa-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={!selectedBed}>
              <Icon name="bed" size={16} />
              <span>
                {mode === 'change' ? 'Confirm Bed Transfer' : 'Confirm Bed Assignment'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
