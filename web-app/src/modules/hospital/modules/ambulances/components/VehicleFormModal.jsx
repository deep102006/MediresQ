import { useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import {
  VEHICLE_TYPES,
  VEHICLE_STATUSES,
  isLicenceExpired,
} from '../data/ambulanceMock.js';

const EMPTY_VEHICLE = {
  id: '',
  registrationNumber: '',
  manufacturer: '',
  model: '',
  vehicleType: 'ALS',
  equipment: '',
  assignedDriverId: '',
  purchaseDate: '',
  lastServiceDate: '',
  nextServiceDue: '',
  status: 'Available',
};

export default function VehicleFormModal({
  mode = 'add',
  initialVehicle = null,
  existingVehicles = [],
  drivers = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() =>
    initialVehicle
      ? { ...EMPTY_VEHICLE, ...initialVehicle, assignedDriverId: initialVehicle.assignedDriverId || '' }
      : EMPTY_VEHICLE
  );
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  // Determine which drivers are eligible for active vehicle assignment
  const getDriverBlockReason = (driver) => {
    if (driver.employmentStatus === 'Inactive' || driver.availability === 'Inactive') {
      return 'Inactive';
    }
    if (isLicenceExpired(driver.licenceExpiryDate)) {
      return 'Licence expired';
    }
    if (driver.availability === 'Off duty' || driver.availability === 'On leave') {
      return driver.availability;
    }
    const assignedElsewhere = existingVehicles.find(
      (v) =>
        v.assignedDriverId === driver.id &&
        v.id !== initialVehicle?.id &&
        v.status !== 'Maintenance' &&
        v.status !== 'Offline'
    );
    if (assignedElsewhere) {
      return `Assigned to ${assignedElsewhere.id}`;
    }
    return null;
  };

  const validate = () => {
    const next = {};
    const normId = form.id.trim().toUpperCase();
    const normReg = form.registrationNumber.trim().toUpperCase();

    if (!normId) {
      next.id = 'Ambulance ID is required (e.g. AMB-14).';
    } else if (
      existingVehicles.some(
        (v) => v.id.toUpperCase() === normId && v.id !== initialVehicle?.id
      )
    ) {
      next.id = `Ambulance ID "${normId}" already exists.`;
    }

    if (!normReg) {
      next.registrationNumber = 'Registration number is required.';
    } else if (
      existingVehicles.some(
        (v) =>
          v.registrationNumber.toUpperCase() === normReg && v.id !== initialVehicle?.id
      )
    ) {
      next.registrationNumber = `Registration "${normReg}" is already registered.`;
    }

    if (!form.manufacturer.trim()) next.manufacturer = 'Manufacturer is required.';
    if (!form.model.trim()) next.model = 'Vehicle model is required.';
    if (!form.vehicleType) next.vehicleType = 'Vehicle type is required.';

    if (form.status === 'Maintenance' && form.assignedDriverId) {
      next.assignedDriverId = 'Vehicles under Maintenance cannot hold an active driver assignment.';
    } else if (form.assignedDriverId) {
      const driver = drivers.find((d) => d.id === form.assignedDriverId);
      const block = driver ? getDriverBlockReason(driver) : 'Invalid driver';
      if (block) {
        next.assignedDriverId = `Cannot assign ${driver?.fullName || 'driver'}: ${block}.`;
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      ...form,
      id: form.id.trim().toUpperCase(),
      registrationNumber: form.registrationNumber.trim().toUpperCase(),
      manufacturer: form.manufacturer.trim(),
      model: form.model.trim(),
      equipment: form.equipment.trim(),
      assignedDriverId: form.assignedDriverId || null,
    });
  };

  return (
    <div className="amb-backdrop amb-backdrop--center" onClick={onClose}>
      <div
        className="amb-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'edit' ? 'Edit Ambulance' : 'Add Ambulance'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="amb-modal__header">
          <div>
            <h2 className="amb-modal__title">
              {mode === 'edit' ? `Edit Ambulance · ${initialVehicle?.id}` : 'Add Ambulance'}
            </h2>
            <p className="amb-modal__sub">
              Register or update hospital vehicle details, equipment, and driver assignment.
            </p>
          </div>
          <button type="button" className="amb-close-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
          <div className="amb-modal__body">
            <div className="amb-form-grid">
              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-id">
                  Ambulance ID <span className="amb-req">*</span>
                </label>
                <input
                  id="veh-id"
                  className={`amb-input ${errors.id ? 'amb-input--error' : ''}`}
                  value={form.id}
                  disabled={mode === 'edit'}
                  onChange={(e) => setField('id', e.target.value)}
                  placeholder="e.g. AMB-14"
                />
                {errors.id && <span className="amb-error">{errors.id}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-reg">
                  Registration Number <span className="amb-req">*</span>
                </label>
                <input
                  id="veh-reg"
                  className={`amb-input ${errors.registrationNumber ? 'amb-input--error' : ''}`}
                  value={form.registrationNumber}
                  onChange={(e) => setField('registrationNumber', e.target.value)}
                  placeholder="e.g. WB-02-AN-1414"
                />
                {errors.registrationNumber && (
                  <span className="amb-error">{errors.registrationNumber}</span>
                )}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-mfg">
                  Vehicle Manufacturer <span className="amb-req">*</span>
                </label>
                <input
                  id="veh-mfg"
                  className={`amb-input ${errors.manufacturer ? 'amb-input--error' : ''}`}
                  value={form.manufacturer}
                  onChange={(e) => setField('manufacturer', e.target.value)}
                  placeholder="e.g. Force Motors"
                />
                {errors.manufacturer && <span className="amb-error">{errors.manufacturer}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-model">
                  Vehicle Model <span className="amb-req">*</span>
                </label>
                <input
                  id="veh-model"
                  className={`amb-input ${errors.model ? 'amb-input--error' : ''}`}
                  value={form.model}
                  onChange={(e) => setField('model', e.target.value)}
                  placeholder="e.g. Traveller 3350 ALS"
                />
                {errors.model && <span className="amb-error">{errors.model}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-type">
                  Vehicle Type <span className="amb-req">*</span>
                </label>
                <select
                  id="veh-type"
                  className="amb-input"
                  value={form.vehicleType}
                  onChange={(e) => setField('vehicleType', e.target.value)}
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-status">
                  Operational Status
                </label>
                <select
                  id="veh-status"
                  className="amb-input"
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {VEHICLE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="amb-field amb-span-2">
                <label className="amb-label" htmlFor="veh-driver">
                  Assigned Primary Driver
                </label>
                <select
                  id="veh-driver"
                  className={`amb-input ${errors.assignedDriverId ? 'amb-input--error' : ''}`}
                  value={form.assignedDriverId}
                  onChange={(e) => setField('assignedDriverId', e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {drivers.map((d) => {
                    const block = getDriverBlockReason(d);
                    return (
                      <option key={d.id} value={d.id} disabled={Boolean(block)}>
                        {d.fullName} ({d.id}){block ? ` — ${block}` : ` · ${d.availability}`}
                      </option>
                    );
                  })}
                </select>
                {errors.assignedDriverId && (
                  <span className="amb-error">{errors.assignedDriverId}</span>
                )}
              </div>

              <div className="amb-field amb-span-2">
                <label className="amb-label" htmlFor="veh-equip">
                  Equipment &amp; Capabilities
                </label>
                <textarea
                  id="veh-equip"
                  className="amb-textarea"
                  value={form.equipment}
                  onChange={(e) => setField('equipment', e.target.value)}
                  placeholder="e.g. Defibrillator, Oxygen Bank, Suction Unit, Multipara Monitor"
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-purchase">
                  Purchase / Registration Date
                </label>
                <input
                  id="veh-purchase"
                  type="date"
                  className="amb-input"
                  value={form.purchaseDate}
                  onChange={(e) => setField('purchaseDate', e.target.value)}
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-last-svc">
                  Last Service Date
                </label>
                <input
                  id="veh-last-svc"
                  type="date"
                  className="amb-input"
                  value={form.lastServiceDate}
                  onChange={(e) => setField('lastServiceDate', e.target.value)}
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="veh-next-svc">
                  Next Service Due Date
                </label>
                <input
                  id="veh-next-svc"
                  type="date"
                  className="amb-input"
                  value={form.nextServiceDue}
                  onChange={(e) => setField('nextServiceDue', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="amb-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              <Icon name="check" size={16} />
              <span>{mode === 'edit' ? 'Save Vehicle Changes' : 'Add Ambulance'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
