import { useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { DRIVER_AVAILABILITIES, getDateAlert } from '../data/ambulanceMock.js';

const EMPTY_DRIVER = {
  id: '',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  licenceNumber: '',
  licenceIssueDate: '',
  licenceExpiryDate: '',
  joiningDate: '',
  employmentStatus: 'Active',
  availability: 'Available',
};

export default function DriverFormModal({
  mode = 'add',
  initialDriver = null,
  existingDrivers = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() =>
    initialDriver ? { ...EMPTY_DRIVER, ...initialDriver } : EMPTY_DRIVER
  );
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const licenceAlert = getDateAlert(form.licenceExpiryDate, 45);

  const validate = () => {
    const next = {};
    const normId = form.id.trim().toUpperCase();
    const normLic = form.licenceNumber.trim().toUpperCase();

    if (!form.fullName.trim()) next.fullName = 'Driver full name is required.';

    if (!normId) {
      next.id = 'Employee ID is required (e.g. EMP-110).';
    } else if (
      existingDrivers.some(
        (d) => d.id.toUpperCase() === normId && d.id !== initialDriver?.id
      )
    ) {
      next.id = `Employee ID "${normId}" already exists.`;
    }

    if (!form.phone.trim()) next.phone = 'Phone number is required.';

    if (!normLic) {
      next.licenceNumber = 'Driving licence number is required.';
    } else if (
      existingDrivers.some(
        (d) =>
          d.licenceNumber.toUpperCase() === normLic && d.id !== initialDriver?.id
      )
    ) {
      next.licenceNumber = `Licence number "${normLic}" is already registered.`;
    }

    if (!form.licenceExpiryDate) {
      next.licenceExpiryDate = 'Licence expiry date is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const finalAvailability =
      form.employmentStatus === 'Inactive' ? 'Inactive' : form.availability;

    onSave({
      ...form,
      id: form.id.trim().toUpperCase(),
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      licenceNumber: form.licenceNumber.trim().toUpperCase(),
      availability: finalAvailability,
    });
  };

  return (
    <div className="amb-backdrop amb-backdrop--center" onClick={onClose}>
      <div
        className="amb-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'edit' ? 'Edit Driver' : 'Add Driver'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="amb-modal__header">
          <div>
            <h2 className="amb-modal__title">
              {mode === 'edit' ? `Edit Driver · ${initialDriver?.fullName}` : 'Add Driver'}
            </h2>
            <p className="amb-modal__sub">
              Maintain driver identity, licence validity, and employment availability.
            </p>
          </div>
          <button type="button" className="amb-close-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
          <div className="amb-modal__body">
            {licenceAlert && (
              <div className="amb-warn-box">
                {licenceAlert.level === 'expired'
                  ? 'Warning: This driving licence is expired. Expired drivers cannot receive new active ambulance duties.'
                  : `Notice: Driving licence expires soon (${licenceAlert.label}). Plan renewal.`}
              </div>
            )}

            <div className="amb-form-grid">
              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-name">
                  Full Name <span className="amb-req">*</span>
                </label>
                <input
                  id="drv-name"
                  className={`amb-input ${errors.fullName ? 'amb-input--error' : ''}`}
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  placeholder="e.g. Rajesh Sarkar"
                />
                {errors.fullName && <span className="amb-error">{errors.fullName}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-id">
                  Employee ID <span className="amb-req">*</span>
                </label>
                <input
                  id="drv-id"
                  className={`amb-input ${errors.id ? 'amb-input--error' : ''}`}
                  value={form.id}
                  disabled={mode === 'edit'}
                  onChange={(e) => setField('id', e.target.value)}
                  placeholder="e.g. EMP-110"
                />
                {errors.id && <span className="amb-error">{errors.id}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-phone">
                  Phone Number <span className="amb-req">*</span>
                </label>
                <input
                  id="drv-phone"
                  type="tel"
                  className={`amb-input ${errors.phone ? 'amb-input--error' : ''}`}
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 98301 00000"
                />
                {errors.phone && <span className="amb-error">{errors.phone}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-email">
                  Email (Optional)
                </label>
                <input
                  id="drv-email"
                  type="email"
                  className="amb-input"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="driver@hospital.org"
                />
              </div>

              <div className="amb-field amb-span-2">
                <label className="amb-label" htmlFor="drv-addr">
                  Address (Optional)
                </label>
                <input
                  id="drv-addr"
                  className="amb-input"
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                  placeholder="Residential address"
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-lic">
                  Driving Licence Number <span className="amb-req">*</span>
                </label>
                <input
                  id="drv-lic"
                  className={`amb-input ${errors.licenceNumber ? 'amb-input--error' : ''}`}
                  value={form.licenceNumber}
                  onChange={(e) => setField('licenceNumber', e.target.value)}
                  placeholder="e.g. WB02-20210045120"
                />
                {errors.licenceNumber && <span className="amb-error">{errors.licenceNumber}</span>}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-join">
                  Joining Date
                </label>
                <input
                  id="drv-join"
                  type="date"
                  className="amb-input"
                  value={form.joiningDate}
                  onChange={(e) => setField('joiningDate', e.target.value)}
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-lic-issue">
                  Licence Issue Date
                </label>
                <input
                  id="drv-lic-issue"
                  type="date"
                  className="amb-input"
                  value={form.licenceIssueDate}
                  onChange={(e) => setField('licenceIssueDate', e.target.value)}
                />
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-lic-exp">
                  Licence Expiry Date <span className="amb-req">*</span>
                </label>
                <input
                  id="drv-lic-exp"
                  type="date"
                  className={`amb-input ${errors.licenceExpiryDate ? 'amb-input--error' : ''}`}
                  value={form.licenceExpiryDate}
                  onChange={(e) => setField('licenceExpiryDate', e.target.value)}
                />
                {errors.licenceExpiryDate && (
                  <span className="amb-error">{errors.licenceExpiryDate}</span>
                )}
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-emp-status">
                  Employment Status
                </label>
                <select
                  id="drv-emp-status"
                  className="amb-input"
                  value={form.employmentStatus}
                  onChange={(e) => setField('employmentStatus', e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="amb-field">
                <label className="amb-label" htmlFor="drv-avail">
                  Availability
                </label>
                <select
                  id="drv-avail"
                  className="amb-input"
                  value={form.employmentStatus === 'Inactive' ? 'Inactive' : form.availability}
                  disabled={form.employmentStatus === 'Inactive'}
                  onChange={(e) => setField('availability', e.target.value)}
                >
                  {DRIVER_AVAILABILITIES.map((av) => (
                    <option key={av} value={av}>
                      {av}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="amb-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              <Icon name="check" size={16} />
              <span>{mode === 'edit' ? 'Save Driver Changes' : 'Add Driver'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
