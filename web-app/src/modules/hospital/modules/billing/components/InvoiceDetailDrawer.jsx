import Icon from '../../../../../components/ui/Icon.jsx';
import {
  HOSPITAL_BILLING_INFO,
  computeInvoiceTotals,
  formatINR,
} from '../data/billingMock.js';
import { PaymentStatusPill } from './InvoiceDirectory.jsx';

export default function InvoiceDetailDrawer({
  invoice,
  patient,
  onClose,
  onOpenRecordPayment,
  onOpenPrintReceipt,
}) {
  if (!invoice) return null;

  const totals = computeInvoiceTotals(invoice);
  const payments = Array.isArray(invoice.payments) ? invoice.payments : [];

  return (
    <div className="bill-backdrop" onClick={onClose}>
      <aside
        className="bill-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Invoice details for ${invoice.id}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bill-drawer__header">
          <div>
            <div className="bill-drawer__eyebrow">
              <span className="mono">{invoice.id}</span>
              <PaymentStatusPill status={totals.paymentStatus} />
              <span className="bill-demo-tag">Synthetic Demo Record</span>
            </div>
            <h2 className="bill-drawer__title">{patient?.name || invoice.patientId}</h2>
            <p className="bill-drawer__sub">
              {HOSPITAL_BILLING_INFO.name} · Date: {invoice.invoiceDate}
            </p>
          </div>
          <button
            type="button"
            className="bill-close-btn"
            onClick={onClose}
            aria-label="Close invoice details"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="bill-drawer__body">
          {/* Hospital & Patient Summary */}
          <section className="bill-section">
            <h3 className="bill-section__title">Hospital &amp; Patient Summary</h3>
            <div className="bill-info-grid">
              <div className="bill-info-item">
                <span className="bill-info-label">Hospital</span>
                <strong>{HOSPITAL_BILLING_INFO.name}</strong>
              </div>
              <div className="bill-info-item">
                <span className="bill-info-label">Invoice Number &amp; Date</span>
                <strong className="mono">
                  {invoice.id} · {invoice.invoiceDate}
                </strong>
              </div>
              <div className="bill-info-item">
                <span className="bill-info-label">Patient ID &amp; Status</span>
                <strong>
                  <span className="mono">{invoice.patientId}</span> ·{' '}
                  {patient?.status || 'Recorded'}
                </strong>
              </div>
              <div className="bill-info-item">
                <span className="bill-info-label">Admission / Emergency Ref</span>
                <strong className="mono">
                  {invoice.admissionRef}
                  {invoice.emergencyRef ? ` · ${invoice.emergencyRef}` : ''}
                </strong>
              </div>
              <div className="bill-info-item">
                <span className="bill-info-label">Current Room / Bed</span>
                <strong>{patient?.roomBed || invoice.roomCategorySnapshot || 'Not assigned'}</strong>
              </div>
              <div className="bill-info-item">
                <span className="bill-info-label">Department</span>
                <strong>{patient?.department || 'Emergency Medicine'}</strong>
              </div>
            </div>
          </section>

          {/* Itemized Charges */}
          <section className="bill-section">
            <h3 className="bill-section__title">Itemized Charges</h3>
            <div className="bill-mini-table-wrap">
              <table className="bill-mini-table">
                <thead>
                  <tr>
                    <th>Description &amp; Category</th>
                    <th className="num">Qty</th>
                    <th className="num">Unit Price</th>
                    <th className="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="bill-cell-stack">
                          <strong>{item.description}</strong>
                          <span className="bill-cell-sub">{item.category}</span>
                        </div>
                      </td>
                      <td className="num mono">{item.qty}</td>
                      <td className="num mono">{formatINR(item.unitPrice)}</td>
                      <td className="num mono">
                        <strong>{formatINR(item.qty * item.unitPrice)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bill-totals-box">
              <div className="bill-totals-row">
                <span>Subtotal</span>
                <strong className="mono">{formatINR(totals.subtotal)}</strong>
              </div>
              {totals.taxAmount > 0 && (
                <div className="bill-totals-row">
                  <span>Applicable Tax ({Math.round(totals.taxRate * 100)}%)</span>
                  <strong className="mono">{formatINR(totals.taxAmount)}</strong>
                </div>
              )}
              <div className="bill-totals-row bill-totals-row--strong">
                <span>Total Payable</span>
                <strong className="mono">{formatINR(totals.totalAmount)}</strong>
              </div>
              <div className="bill-totals-row">
                <span>Amount Paid</span>
                <strong className="mono bill-text-ok">{formatINR(totals.amountPaid)}</strong>
              </div>
              <div className="bill-totals-row bill-totals-row--balance">
                <span>Remaining Balance</span>
                <strong className={`mono ${totals.outstanding > 0 ? 'bill-text-warn' : 'bill-text-ok'}`}>
                  {formatINR(totals.outstanding)}
                </strong>
              </div>
            </div>
          </section>

          {/* Payment History */}
          <section className="bill-section">
            <div className="bill-section__head">
              <h3 className="bill-section__title">Payment History ({payments.length})</h3>
            </div>
            {payments.length === 0 ? (
              <p className="muted bill-empty-note">
                No payments recorded against this invoice yet.
              </p>
            ) : (
              <div className="bill-pay-list">
                {payments.map((pay) => (
                  <div key={pay.id} className="bill-pay-item">
                    <div>
                      <div className="bill-pay-item__top">
                        <strong>{formatINR(pay.amount)}</strong>
                        <span className="bill-pill bill-pill--info">{pay.method}</span>
                      </div>
                      <div className="bill-cell-sub mono">
                        {pay.id} · Ref: {pay.reference} · {pay.date}
                      </div>
                      {pay.note && <div className="bill-cell-sub">{pay.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="bill-drawer__footer">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => onOpenPrintReceipt(invoice)}
          >
            <Icon name="download" size={15} />
            <span>Printable Receipt</span>
          </button>
          {totals.outstanding > 0 && (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onOpenRecordPayment(invoice)}
            >
              <Icon name="receipt" size={15} />
              <span>Record Payment</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
