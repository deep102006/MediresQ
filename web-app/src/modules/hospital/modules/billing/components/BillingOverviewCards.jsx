import Icon from '../../../../../components/ui/Icon.jsx';
import { formatINR } from '../data/billingMock.js';

export default function BillingOverviewCards({ summary }) {
  const cards = [
    {
      label: 'Total Billed Amount',
      value: formatINR(summary.totalBilled),
      sub: `Across ${summary.invoiceCount} demo invoices`,
      icon: 'receipt',
      tone: 'accent',
    },
    {
      label: 'Amount Collected',
      value: formatINR(summary.totalCollected),
      sub: 'Recorded hospital payments',
      icon: 'check',
      tone: 'success',
    },
    {
      label: 'Outstanding Balance',
      value: formatINR(summary.totalOutstanding),
      sub: 'Remaining receivable (INR)',
      icon: 'clock',
      tone: summary.totalOutstanding > 0 ? 'warning' : 'success',
    },
    {
      label: 'Fully Paid Invoices',
      value: summary.paidCount,
      sub: 'Settled in full',
      icon: 'shield',
      tone: 'success',
    },
    {
      label: 'Pending Invoices',
      value: summary.pendingCount,
      sub: 'No payment recorded yet',
      icon: 'siren',
      tone: summary.pendingCount > 0 ? 'critical' : 'neutral',
    },
    {
      label: 'Partially Paid Invoices',
      value: summary.partialCount,
      sub: 'Advance / installment received',
      icon: 'chart',
      tone: 'info',
    },
  ];

  return (
    <section className="bill-kpi-grid" aria-label="Billing and payments overview">
      {cards.map((c) => (
        <article key={c.label} className={`bill-kpi bill-kpi--${c.tone}`}>
          <div className="bill-kpi__top">
            <span className="bill-kpi__label">{c.label}</span>
            <span className="bill-kpi__icon" aria-hidden="true">
              <Icon name={c.icon} size={16} />
            </span>
          </div>
          <div className="bill-kpi__value">{c.value}</div>
          <div className="bill-kpi__sub">{c.sub}</div>
        </article>
      ))}
    </section>
  );
}
