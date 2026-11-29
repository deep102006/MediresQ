import { useMemo, useState } from 'react';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import BillingOverviewCards from '../components/BillingOverviewCards.jsx';
import InvoiceDirectory from '../components/InvoiceDirectory.jsx';
import InvoiceDetailDrawer from '../components/InvoiceDetailDrawer.jsx';
import RecordPaymentModal from '../components/RecordPaymentModal.jsx';
import PrintableReceiptModal from '../components/PrintableReceiptModal.jsx';
import './BillingPayments.css';

export default function BillingPayments() {
  const { patients, invoices, billingSummary, recordInvoicePayment } = useHospitalData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [paymentModalInvoiceId, setPaymentModalInvoiceId] = useState(null);
  const [printModalInvoiceId, setPrintModalInvoiceId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { tone: 'success' | 'error', text: string }

  const patientsById = useMemo(() => {
    const map = new Map();
    for (const p of patients) map.set(p.id, p);
    return map;
  }, [patients]);

  const selectedInvoice = useMemo(
    () => invoices.find((inv) => inv.id === selectedInvoiceId) || null,
    [invoices, selectedInvoiceId]
  );

  const paymentModalInvoice = useMemo(
    () => invoices.find((inv) => inv.id === paymentModalInvoiceId) || null,
    [invoices, paymentModalInvoiceId]
  );

  const printModalInvoice = useMemo(
    () => invoices.find((inv) => inv.id === printModalInvoiceId) || null,
    [invoices, printModalInvoiceId]
  );

  const handleRecordPayment = (invoiceId, payload) => {
    const res = recordInvoicePayment(invoiceId, payload);
    if (res) {
      setFeedback({ tone: res.ok ? 'success' : 'error', text: res.message });
    }
    return res;
  };

  return (
    <div className="billing-module">
      <header className="bill-header">
        <div>
          <h1 className="bill-header__title">Billing &amp; Payments</h1>
          <p className="bill-header__sub">
            Track patient invoices, itemized hospital charges, and manual payment receipts in INR
            (₹).
          </p>
        </div>

        <div className="bill-header__meta">
          <span className="bill-demo-pill">
            <Icon name="receipt" size={14} />
            <span>Demo Billing Desk · Synthetic INR Records</span>
          </span>
        </div>
      </header>

      {feedback && (
        <div
          className={`bill-banner bill-banner--${feedback.tone}`}
          role="status"
          aria-live="polite"
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="bill-banner__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <BillingOverviewCards summary={billingSummary} />

      <InvoiceDirectory
        invoices={invoices}
        patientsById={patientsById}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onSelectInvoice={(id) => setSelectedInvoiceId(id)}
        onOpenRecordPayment={(inv) => setPaymentModalInvoiceId(inv.id)}
      />

      <InvoiceDetailDrawer
        invoice={selectedInvoice}
        patient={selectedInvoice ? patientsById.get(selectedInvoice.patientId) : null}
        onClose={() => setSelectedInvoiceId(null)}
        onOpenRecordPayment={(inv) => setPaymentModalInvoiceId(inv.id)}
        onOpenPrintReceipt={(inv) => setPrintModalInvoiceId(inv.id)}
      />

      {paymentModalInvoice && (
        <RecordPaymentModal
          invoice={paymentModalInvoice}
          patient={patientsById.get(paymentModalInvoice.patientId)}
          onSubmitPayment={handleRecordPayment}
          onClose={() => setPaymentModalInvoiceId(null)}
        />
      )}

      {printModalInvoice && (
        <PrintableReceiptModal
          invoice={printModalInvoice}
          patient={patientsById.get(printModalInvoice.patientId)}
          onClose={() => setPrintModalInvoiceId(null)}
        />
      )}
    </div>
  );
}
