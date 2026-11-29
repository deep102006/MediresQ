import { useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import {
  PAYMENT_METHODS,
  computeInvoiceTotals,
  formatINR,
} from '../data/billingMock.js';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatInputDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function RecordPaymentModal({ invoice, patient, onSubmitPayment, onClose }) {
  const totals = computeInvoiceTotals(invoice);

  const [amount, setAmount] = useState(String(totals.outstanding));
  const [method, setMethod] = useState('UPI');
  const [reference, setReference] = useState('');
  const [dateInput, setDateInput] = useState(todayIso());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  if (!invoice) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter a valid payment amount greater than ₹0.');
      return;
    }
    if (parsed > totals.outstanding) {
      setError(
        `Amount cannot exceed the remaining balance of ${formatINR(totals.outstanding)}.`
      );
      return;
    }
    if (method !== 'Cash' && !reference.trim()) {
      setError(`Please enter a transaction or reference number for ${method} payments.`);
      return;
    }

    const res = onSubmitPayment(invoice.id, {
      amount: parsed,
      method,
      reference: reference.trim() || 'Counter Cash Receipt',
      date: formatInputDate(dateInput),
      note: note.trim() || null,
    });

    if (!res.ok) {
      setError(res.message);
      return;
    }
    onClose();
  };

  return (
    <div className="bill-backdrop bill-backdrop--center" onClick={onClose}>
      <div
        className="bill-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Record payment for ${invoice.id}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bill-modal__header">
          <div>
            <h2 className="bill-modal__title">Record Hospital Payment</h2>
            <p className="bill-modal__sub">
              Invoice <strong className="mono">{invoice.id}</strong> ·{' '}
              {patient?.name || invoice.patientId} · Outstanding:{' '}
              <strong className="mono">{formatINR(totals.outstanding)}</strong>
            </p>
          </div>
          <button
            type="button"
            className="bill-close-btn"
            onClick={onClose}
            aria-label="Close payment modal"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="bill-modal__body">
            <div className="bill-info-banner">
              Manual billing desk entry only — this demo records hospital payment receipts without
              connecting to any live bank, card, or UPI gateway.
            </div>

            {error && (
              <div className="bill-error-box" role="alert">
                {error}
              </div>
            )}

            <div className="bill-form-grid">
              <label className="bill-field">
                <span>Payment Amount (₹)</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={totals.outstanding}
                  className="bill-input"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                  }}
                  required
                />
                <button
                  type="button"
                  className="bill-quick-link"
                  onClick={() => setAmount(String(totals.outstanding))}
                >
                  Fill full outstanding ({formatINR(totals.outstanding)})
                </button>
              </label>

              <label className="bill-field">
                <span>Payment Method</span>
                <select
                  className="bill-input"
                  value={method}
                  onChange={(e) => {
                    setMethod(e.target.value);
                    setError('');
                  }}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="bill-form-grid">
              <label className="bill-field">
                <span>
                  Transaction / Reference No. {method === 'Cash' ? '(Optional)' : '(Required)'}
                </span>
                <input
                  type="text"
                  className="bill-input"
                  value={reference}
                  onChange={(e) => {
                    setReference(e.target.value);
                    setError('');
                  }}
                  placeholder={
                    method === 'Cash'
                      ? 'e.g., CASH-RCPT-501'
                      : `e.g., DEMO-${method.toUpperCase().replace(/\s+/g, '')}-1042`
                  }
                />
              </label>

              <label className="bill-field">
                <span>Payment Date</span>
                <input
                  type="date"
                  className="bill-input"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  required
                />
              </label>
            </div>

            <label className="bill-field">
              <span>Receipt Note (Optional)</span>
              <input
                type="text"
                className="bill-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Partial ward deposit or final discharge settlement"
              />
            </label>
          </div>

          <div className="bill-modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              <Icon name="check" size={15} />
              <span>Save Payment Record</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
