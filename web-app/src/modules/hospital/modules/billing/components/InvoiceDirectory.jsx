import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { computeInvoiceTotals, formatINR } from '../data/billingMock.js';

export function PaymentStatusPill({ status }) {
  const tone =
    status === 'Paid' ? 'success' : status === 'Partial' ? 'warning' : 'critical';
  return <span className={`bill-pill bill-pill--${tone}`}>{status}</span>;
}

export default function InvoiceDirectory({
  invoices,
  patientsById,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onSelectInvoice,
  onOpenRecordPayment,
}) {
  const rows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return invoices
      .map((inv) => {
        const patient = patientsById.get(inv.patientId) || null;
        const totals = computeInvoiceTotals(inv);
        return { inv, patient, totals };
      })
      .filter(({ totals }) => {
        if (statusFilter === 'All') return true;
        return totals.paymentStatus === statusFilter;
      })
      .filter(({ inv, patient }) => {
        if (!q) return true;
        const haystack = `${inv.id} ${inv.patientId} ${patient?.name || ''} ${inv.admissionRef || ''} ${inv.emergencyRef || ''}`.toLowerCase();
        return haystack.includes(q);
      });
  }, [invoices, patientsById, searchTerm, statusFilter]);

  return (
    <Card
      title="Patient Invoices"
      subtitle={`Showing ${rows.length} of ${invoices.length} invoices · Linked to shared Patient & Admission records (Illustrative demo INR pricing)`}
      flush
      ripple="subtle"
    >
      <div className="bill-toolbar">
        <label className="bill-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search invoice ID, patient name, patient ID, admission ref…"
            aria-label="Search patient invoices"
          />
        </label>

        <div className="filter-pills" role="group" aria-label="Filter invoices by payment status">
          {['All', 'Paid', 'Partial', 'Unpaid'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${statusFilter === status ? 'is-active' : ''}`}
              onClick={() => onStatusFilterChange(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Patient</th>
              <th>Admission Ref</th>
              <th>Invoice Date</th>
              <th>Total (₹)</th>
              <th>Paid (₹)</th>
              <th>Outstanding (₹)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="table__empty" colSpan={9}>
                  No invoices match your search or status filter.
                </td>
              </tr>
            ) : (
              rows.map(({ inv, patient, totals }) => (
                <tr
                  key={inv.id}
                  className="bill-row"
                  onClick={() => onSelectInvoice(inv.id)}
                >
                  <td className="mono">
                    <strong>{inv.id}</strong>
                  </td>
                  <td>
                    <div className="bill-cell-stack">
                      <strong>{patient?.name || 'Linked Patient'}</strong>
                      <span className="bill-cell-sub mono">
                        {inv.patientId}
                        {patient?.status ? ` · ${patient.status}` : ''}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="bill-cell-stack">
                      <span className="mono">{inv.admissionRef}</span>
                      {inv.emergencyRef && (
                        <span className="bill-cell-sub mono">{inv.emergencyRef}</span>
                      )}
                    </div>
                  </td>
                  <td className="muted">{inv.invoiceDate}</td>
                  <td className="mono">
                    <strong>{formatINR(totals.totalAmount)}</strong>
                  </td>
                  <td className="mono muted">{formatINR(totals.amountPaid)}</td>
                  <td className="mono">
                    <strong className={totals.outstanding > 0 ? 'bill-text-warn' : 'bill-text-ok'}>
                      {formatINR(totals.outstanding)}
                    </strong>
                  </td>
                  <td>
                    <PaymentStatusPill status={totals.paymentStatus} />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="bill-inline-actions">
                      <button
                        type="button"
                        className="btn btn--ghost bill-btn-sm"
                        onClick={() => onSelectInvoice(inv.id)}
                      >
                        Details
                      </button>
                      {totals.outstanding > 0 && (
                        <button
                          type="button"
                          className="btn btn--primary bill-btn-sm"
                          onClick={() => onOpenRecordPayment(inv)}
                        >
                          Record Payment
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
