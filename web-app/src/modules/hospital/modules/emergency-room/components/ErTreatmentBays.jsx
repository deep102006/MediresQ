import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';

function statusTone(status) {
  if (status === 'Available') return 'success';
  if (status === 'Occupied') return 'accent';
  if (status === 'Reserved') return 'warning';
  return 'muted';
}

export default function ErTreatmentBays({
  erBeds,
  onAssignToBay,
  onViewPatient,
  onChangeBayForPatient,
  onReleaseBay,
  onMarkMaintenance,
  onRestoreAvailable,
}) {
  return (
    <Card
      title="Emergency Treatment Bays"
      subtitle="Live view of all 8 shared Emergency Room beds · Synchronized atomically with Rooms & Beds and Hospital Overview"
      ripple="subtle"
    >
      <div className="er-bay-grid">
        {erBeds.map((bed) => {
          const tone = statusTone(bed.status);
          const isAvailable = bed.status === 'Available';
          const isOccupied = bed.status === 'Occupied';
          const isReserved = bed.status === 'Reserved';
          const isMaintenance = bed.status === 'Under Maintenance';

          return (
            <article key={bed.id} className={`er-bay-card er-bay-card--${tone}`}>
              <div className="er-bay-card__head">
                <div>
                  <div className="er-bay-card__id mono">{bed.id}</div>
                  <div className="er-bay-card__name">{bed.bayName}</div>
                </div>
                <span className={`er-pill er-pill--${tone}`}>{bed.status}</span>
              </div>

              <div className="er-bay-card__body">
                {isOccupied ? (
                  <div className="er-bay-occupant">
                    <strong>{bed.patientName || 'Unknown Patient'}</strong>
                    <span className="mono muted">
                      {bed.patientId || 'ID unavailable'}
                      {bed.emergencyRef ? ` · ${bed.emergencyRef}` : ''}
                    </span>
                  </div>
                ) : isReserved ? (
                  <div className="er-bay-note">
                    <strong>{bed.patientName || 'Reserved for incoming intake'}</strong>
                    {bed.emergencyRef && (
                      <span className="mono muted">Ref: {bed.emergencyRef}</span>
                    )}
                    <span className="er-bay-guard">Cannot be assigned while Reserved</span>
                  </div>
                ) : isMaintenance ? (
                  <div className="er-bay-note">
                    <span>{bed.maintenanceNote || 'Bay under maintenance'}</span>
                    <span className="er-bay-guard">Cannot be assigned under Maintenance</span>
                  </div>
                ) : (
                  <div className="er-bay-note">
                    <span>Ready for immediate emergency patient assignment.</span>
                  </div>
                )}
              </div>

              <div className="er-bay-card__actions">
                {isAvailable && (
                  <>
                    <button
                      type="button"
                      className="btn btn--primary er-btn-sm"
                      onClick={() => onAssignToBay(bed)}
                    >
                      <Icon name="bed" size={14} />
                      <span>Assign Patient</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost er-btn-sm"
                      onClick={() => onMarkMaintenance(bed)}
                    >
                      Maintenance
                    </button>
                  </>
                )}

                {isOccupied && bed.patientId && (
                  <>
                    <button
                      type="button"
                      className="btn btn--ghost er-btn-sm"
                      onClick={() => onViewPatient(bed.patientId)}
                    >
                      Patient
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary er-btn-sm"
                      onClick={() => onChangeBayForPatient(bed.patientId)}
                    >
                      Change Bay
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost er-btn-sm"
                      onClick={() => onReleaseBay(bed)}
                    >
                      Release
                    </button>
                  </>
                )}

                {(isReserved || isMaintenance) && (
                  <button
                    type="button"
                    className="btn btn--secondary er-btn-sm"
                    onClick={() => onRestoreAvailable(bed)}
                  >
                    Restore Available
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Card>
  );
}
