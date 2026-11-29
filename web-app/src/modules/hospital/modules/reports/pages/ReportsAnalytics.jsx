import { useMemo, useState } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import BarChart from '../../../../../components/charts/BarChart.jsx';
import DonutChart from '../../../../../components/charts/DonutChart.jsx';
import AreaTrendChart from '../../../../../components/charts/AreaTrendChart.jsx';
import { useHospitalData } from '../../../context/HospitalDataContext.jsx';
import { useHospitalEmergencies } from '../../../context/HospitalEmergencyContext.jsx';
import { hospitalInfo } from '../../../../../data/hospitalMock.js';
import { formatINR } from '../../billing/data/billingMock.js';
import {
  REPORT_REFERENCE_DATE,
  loadReadOnlyVehicles,
  resolveDateWindow,
  buildReportsAnalytics,
  buildReportsCsv,
} from '../data/reportsAggregator.js';
import './ReportsAnalytics.css';

export default function ReportsAnalytics() {
  const { patients, rooms, erBeds, invoices, requestHistory, capacity } = useHospitalData();
  const { requests } = useHospitalEmergencies();

  const [preset, setPreset] = useState('30d'); // '7d' | '30d' | '90d' | 'custom'
  const [customFrom, setCustomFrom] = useState('2026-11-26');
  const [customTo, setCustomTo] = useState(REPORT_REFERENCE_DATE);
  const [feedback, setFeedback] = useState(null);

  const vehicles = useMemo(() => loadReadOnlyVehicles(), []);

  const dateWindow = useMemo(
    () => resolveDateWindow(preset, customFrom, customTo),
    [preset, customFrom, customTo]
  );

  const generatedAt = useMemo(
    () =>
      new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    []
  );

  const analytics = useMemo(
    () =>
      buildReportsAnalytics({
        requestHistory,
        liveRequests: requests,
        patients,
        rooms,
        erBeds,
        capacity,
        invoices,
        vehicles,
        dateWindow,
      }),
    [requestHistory, requests, patients, rooms, erBeds, capacity, invoices, vehicles, dateWindow]
  );

  const handleExportCsv = () => {
    const csv = buildReportsCsv({
      hospitalName: hospitalInfo.name,
      generatedAt,
      dateWindow,
      analytics,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mediresq-hospital-report-${dateWindow.from}-to-${dateWindow.to}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedback(`Exported CSV report for ${dateWindow.label}.`);
  };

  const handlePrint = () => {
    window.print();
  };

  // Chart datasets
  const decisionDonut = [
    { label: 'Accepted', value: analytics.emergency.acceptedCount, color: 'var(--color-success)' },
    { label: 'Declined', value: analytics.emergency.declinedCount, color: 'var(--color-critical)' },
    { label: 'Cancelled', value: analytics.emergency.cancelledCount, color: 'var(--color-warning)' },
    { label: 'Expired', value: analytics.emergency.expiredCount, color: 'var(--color-text-muted)' },
  ];

  const severityBarData = analytics.emergency.severityCounts.map((s) => ({
    label: s.label,
    values: [
      {
        key: s.label,
        label: s.label,
        value: s.count,
        color:
          s.label === 'Critical'
            ? 'var(--color-critical)'
            : s.label === 'Serious'
              ? 'var(--color-warning)'
              : 'var(--color-success)',
      },
    ],
  }));

  const roomCatBarData = [
    ...analytics.capacity.categoryBreakdown.map((c) => ({
      label: c.category,
      values: [
        { key: 'occ', label: 'Occupied', value: c.occupied, color: 'var(--color-accent)' },
        { key: 'avail', label: 'Available', value: c.available, color: 'var(--color-success)' },
      ],
    })),
    {
      label: 'ER',
      values: [
        { key: 'occ', label: 'Occupied', value: analytics.capacity.erOccupied, color: 'var(--color-accent)' },
        { key: 'avail', label: 'Available', value: analytics.capacity.erAvailable, color: 'var(--color-success)' },
      ],
    },
  ];

  const fleetDonut = analytics.capacity.fleetStatusDistribution.map((s) => ({
    label: s.status,
    value: s.count,
    color:
      s.status === 'Available'
        ? 'var(--color-success)'
        : s.status === 'Maintenance'
          ? 'var(--color-warning)'
          : s.status === 'Offline'
            ? 'var(--color-text-muted)'
            : 'var(--color-accent)',
  }));

  const admissionBarData = analytics.capacity.admissionTrends.map((t) => ({
    label: t.label,
    values: [
      { key: 'adm', label: 'Admissions', value: t.admitted, color: 'var(--color-accent)' },
      { key: 'dis', label: 'Discharges', value: t.discharged, color: 'var(--color-success)' },
    ],
  }));

  const invoiceStatusDonut = [
    { label: 'Paid', value: analytics.financial.paidInvoices, color: 'var(--color-success)' },
    { label: 'Partial', value: analytics.financial.partialInvoices, color: 'var(--color-warning)' },
    { label: 'Unpaid', value: analytics.financial.unpaidInvoices, color: 'var(--color-critical)' },
  ];

  const paymentMethodBarData = analytics.financial.paymentMethodDistribution.map((m) => ({
    label: m.method,
    values: [{ key: m.method, label: 'Collected (₹)', value: m.amount, color: 'var(--color-accent)' }],
  }));

  const overviewCards = [
    { label: 'Total Emergency Requests', value: analytics.kpis.totalRequests, sub: 'In selected period', icon: 'siren', tone: 'accent' },
    { label: 'Accepted Requests', value: analytics.kpis.acceptedRequests, sub: 'Confirmed hospital intake', icon: 'check', tone: 'success' },
    { label: 'Completed Cases', value: analytics.kpis.completedCases, sub: 'Admitted / transferred / discharged', icon: 'shield', tone: 'info' },
    { label: 'Patient Admissions', value: analytics.kpis.totalAdmissions, sub: 'Reconciled with Patients module', icon: 'user', tone: 'accent' },
    { label: 'Current Bed Occupancy', value: `${analytics.kpis.bedOccupancyPct}%`, sub: `${analytics.kpis.occupiedBeds}/${analytics.kpis.totalBeds} live beds occupied`, icon: 'bed', tone: 'warning' },
    { label: 'Total Billed (INR)', value: formatINR(analytics.kpis.totalBilled), sub: `${analytics.financial.invoiceCount} invoices in period`, icon: 'receipt', tone: 'info' },
    { label: 'Payments Collected', value: formatINR(analytics.kpis.totalCollected), sub: `Outstanding: ${formatINR(analytics.financial.totalOutstanding)}`, icon: 'chart', tone: 'success' },
  ];

  return (
    <div className="reports-module">
      <header className="rep-header">
        <div>
          <h1 className="rep-header__title">Reports &amp; Analytics</h1>
          <p className="rep-header__sub">
            {hospitalInfo.name} · Generated {generatedAt} · Period: <strong>{dateWindow.label}</strong>
          </p>
        </div>

        <div className="rep-header__actions no-print">
          <button type="button" className="btn btn--secondary rep-btn-sm" onClick={handleExportCsv}>
            <Icon name="download" size={14} />
            <span>Export CSV</span>
          </button>
          <button type="button" className="btn btn--primary rep-btn-sm" onClick={handlePrint}>
            <Icon name="receipt" size={14} />
            <span>Print Report</span>
          </button>
        </div>
      </header>

      {/* Date Filter Bar */}
      <section className="rep-filter-bar no-print" aria-label="Reporting date range">
        <div className="filter-pills" role="group" aria-label="Preset reporting periods">
          {[
            { key: '7d', label: 'Last 7 days' },
            { key: '30d', label: 'Last 30 days' },
            { key: '90d', label: 'Last 90 days' },
            { key: 'custom', label: 'Custom range' },
          ].map((p) => (
            <button
              key={p.key}
              type="button"
              className={`filter-pill ${preset === p.key ? 'is-active' : ''}`}
              onClick={() => setPreset(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="rep-custom-dates">
            <label className="rep-date-field">
              <span>From</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                aria-label="Report start date"
              />
            </label>
            <label className="rep-date-field">
              <span>To</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                aria-label="Report end date"
              />
            </label>
          </div>
        )}

        <span className="rep-coverage-note">
          Demo data coverage: 26 Nov 2026 – 29 Nov 2026 (live capacity reflects current state).
        </span>
      </section>

      {feedback && (
        <div className="rep-banner no-print" role="status" aria-live="polite">
          <span>{feedback}</span>
          <button
            type="button"
            className="rep-banner__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      {/* 7 Reporting Overview KPI Cards */}
      <section className="rep-kpi-grid" aria-label="Reporting overview KPIs">
        {overviewCards.map((c) => (
          <article key={c.label} className={`rep-kpi rep-kpi--${c.tone}`}>
            <div className="rep-kpi__top">
              <span className="rep-kpi__label">{c.label}</span>
              <span className="rep-kpi__icon" aria-hidden="true">
                <Icon name={c.icon} size={16} />
              </span>
            </div>
            <div className="rep-kpi__value">{c.value}</div>
            <div className="rep-kpi__sub">{c.sub}</div>
          </article>
        ))}
      </section>

      {/* SECTION A: Emergency Response Analytics */}
      <section className="rep-section">
        <h2 className="rep-section__heading">Emergency Response Analytics</h2>
        <div className="rep-grid-2">
          <Card title="Emergency Requests Over Time" subtitle="Daily volume in selected period" ripple="subtle">
            {analytics.emergency.requestsOverTime.length === 0 ? (
              <p className="rep-empty">No emergency requests recorded in this date range.</p>
            ) : (
              <AreaTrendChart
                points={analytics.emergency.requestsOverTime}
                unit=" req"
                ariaLabel="Emergency requests over time"
              />
            )}
          </Card>

          <Card title="Hospital Decision Breakdown" subtitle="Accepted vs Declined, Cancelled & Expired" ripple="subtle">
            {analytics.kpis.totalRequests === 0 ? (
              <p className="rep-empty">No decisions recorded in this date range.</p>
            ) : (
              <DonutChart
                segments={decisionDonut}
                centerValue={analytics.kpis.totalRequests}
                centerLabel="Requests"
                ariaLabel="Hospital decision breakdown"
              />
            )}
          </Card>

          <Card title="Emergency Severity Distribution" subtitle="Critical, Serious, and Stable cases" ripple="subtle">
            {analytics.kpis.totalRequests === 0 ? (
              <p className="rep-empty">No severity data available for this date range.</p>
            ) : (
              <BarChart
                data={severityBarData}
                unit=" cases"
                ariaLabel="Emergency severity distribution"
              />
            )}
          </Card>

          <Card
            title="Arrival Intervals & Case Outcomes"
            subtitle="Computed strictly from recorded acceptedAt → arrivedAt timestamps"
            ripple="subtle"
          >
            <div className="rep-metric-box">
              <div>
                <span className="rep-metric-label">Avg. Acceptance-to-Arrival Time</span>
                <strong className="rep-metric-val">
                  {analytics.emergency.arrivalMetrics.hasData
                    ? `${analytics.emergency.arrivalMetrics.avgMinutes} min`
                    : 'Unavailable (no paired timestamps)'}
                </strong>
                <span className="rep-metric-sub">
                  {analytics.emergency.arrivalMetrics.hasData
                    ? `Based on ${analytics.emergency.arrivalMetrics.sampleCount} recorded arrival(s) (range ${analytics.emergency.arrivalMetrics.minMinutes}–${analytics.emergency.arrivalMetrics.maxMinutes} min) · ${analytics.emergency.arrivalMetrics.unavailableCount} active/historical case(s) without arrival timestamp.`
                    : 'Not measured — unavailable metrics are never displayed as zero.'}
                </span>
              </div>
            </div>

            <div className="rep-list-block">
              <h3 className="rep-subhead">Final Case Outcomes</h3>
              {analytics.emergency.outcomeDistribution.length === 0 ? (
                <p className="rep-empty">No outcomes in this date range.</p>
              ) : (
                <ul className="rep-stat-list">
                  {analytics.emergency.outcomeDistribution.map((o) => (
                    <li key={o.label}>
                      <span>{o.label}</span>
                      <strong className="mono">{o.count}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rep-list-block">
              <h3 className="rep-subhead">Top Ambulance Utilization (in period)</h3>
              {analytics.emergency.ambulanceActivity.length === 0 ? (
                <p className="rep-empty">No ambulance dispatches recorded in this date range.</p>
              ) : (
                <ul className="rep-stat-list">
                  {analytics.emergency.ambulanceActivity.map((a) => (
                    <li key={a.id}>
                      <span className="mono">{a.id}</span>
                      <strong className="mono">{a.cases} case{a.cases === 1 ? '' : 's'}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* SECTION B: Capacity & Resource Analytics */}
      <section className="rep-section">
        <h2 className="rep-section__heading">Capacity &amp; Resource Analytics</h2>
        <div className="rep-mini-stats">
          <div className="rep-mini-stat">
            <span>Inpatient Beds (Total)</span>
            <strong>{analytics.capacity.inpatientBreakdown.total}</strong>
          </div>
          <div className="rep-mini-stat">
            <span>Inpatient Available</span>
            <strong className="rep-ok">{analytics.capacity.inpatientBreakdown.available}</strong>
          </div>
          <div className="rep-mini-stat">
            <span>Inpatient Occupied</span>
            <strong>{analytics.capacity.inpatientBreakdown.occupied}</strong>
          </div>
          <div className="rep-mini-stat">
            <span>Inpatient Reserved / Maint.</span>
            <strong>
              {analytics.capacity.inpatientBreakdown.reserved} /{' '}
              {analytics.capacity.inpatientBreakdown.maintenance}
            </strong>
          </div>
          <div className="rep-mini-stat">
            <span>ER Capacity &amp; Utilization</span>
            <strong>
              {analytics.capacity.erOccupied}/{analytics.capacity.erTotal} ({analytics.capacity.erUtilizationPct}%)
            </strong>
          </div>
          <div className="rep-mini-stat">
            <span>Ambulances Available</span>
            <strong className="rep-ok">
              {analytics.capacity.fleetAvailable}/{analytics.capacity.fleetTotal}
            </strong>
          </div>
        </div>

        <div className="rep-grid-2">
          <Card title="Room Category &amp; ER Distribution" subtitle="Live occupied vs available beds" ripple="subtle">
            <BarChart
              data={roomCatBarData}
              legend={[
                { key: 'occ', label: 'Occupied', color: 'var(--color-accent)' },
                { key: 'avail', label: 'Available', color: 'var(--color-success)' },
              ]}
              unit=" beds"
              ariaLabel="Room category and ER bed distribution"
            />
          </Card>

          <Card title="Ambulance Operational Status" subtitle="Read-only live fleet snapshot" ripple="subtle">
            <DonutChart
              segments={fleetDonut}
              centerValue={analytics.capacity.fleetTotal}
              centerLabel="Units"
              ariaLabel="Ambulance operational status"
            />
          </Card>

          <Card
            title="Patient Admission &amp; Discharge Trends"
            subtitle="Daily intake vs discharges in selected date range"
            ripple="subtle"
          >
            {analytics.capacity.admissionTrends.length === 0 ? (
              <p className="rep-empty">No admission or discharge activity in this date range.</p>
            ) : (
              <BarChart
                data={admissionBarData}
                legend={[
                  { key: 'adm', label: 'Admissions', color: 'var(--color-accent)' },
                  { key: 'dis', label: 'Discharges', color: 'var(--color-success)' },
                ]}
                unit=" patients"
                ariaLabel="Patient admission and discharge trends"
              />
            )}
          </Card>
        </div>
      </section>

      {/* SECTION C: Financial Analytics (INR) */}
      <section className="rep-section">
        <h2 className="rep-section__heading">Financial Analytics (INR ₹)</h2>
        <div className="rep-grid-2">
          <Card title="Invoice Payment Status" subtitle="Paid, Partially Paid &amp; Unpaid invoices" ripple="subtle">
            {analytics.financial.invoiceCount === 0 ? (
              <p className="rep-empty">No invoices recorded in this date range.</p>
            ) : (
              <DonutChart
                segments={invoiceStatusDonut}
                centerValue={analytics.financial.invoiceCount}
                centerLabel="Invoices"
                ariaLabel="Invoice payment status distribution"
              />
            )}
          </Card>

          <Card title="Payment Method Distribution (₹)" subtitle="Collected INR by payment method" ripple="subtle">
            {analytics.financial.totalCollected === 0 ? (
              <p className="rep-empty">No payments collected in this date range.</p>
            ) : (
              <BarChart
                data={paymentMethodBarData}
                unit=" INR"
                ariaLabel="Payment method distribution in INR"
              />
            )}
          </Card>

          <Card title="Billing Trends Over Time (₹)" subtitle="Daily invoiced totals in selected period" ripple="subtle">
            {analytics.financial.billingTrends.length === 0 ? (
              <p className="rep-empty">No billing records in this date range.</p>
            ) : (
              <AreaTrendChart
                points={analytics.financial.billingTrends}
                unit=" INR"
                ariaLabel="Billing trends over time"
              />
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
