// Pure analytics & reporting aggregation helpers for Module 10 — Reports & Analytics.
// Aggregates strictly from shared HospitalDataContext, HospitalEmergencyContext,
// and read-only Ambulance fleet records (no duplicate database or separate storage key).

import { computeInvoiceTotals, formatINR, PAYMENT_METHODS } from '../../billing/data/billingMock.js';
import { initialVehicles } from '../../ambulances/data/ambulanceMock.js';

const AMBULANCE_STORAGE_KEY = 'mediresq-ambulances-module-v1';

export const REPORT_REFERENCE_DATE = '2026-11-29';

export function loadReadOnlyVehicles() {
  try {
    const raw = localStorage.getItem(AMBULANCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.vehicles) && parsed.vehicles.length > 0) {
        return parsed.vehicles;
      }
    }
  } catch {
    // Fallback to initial demo fleet
  }
  return initialVehicles;
}

export function extractIsoDate(stamp) {
  if (!stamp) return null;
  const s = String(stamp);
  const isoMatch = s.match(/\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return isoMatch[0];

  // Parse 'DD Mon YYYY' (e.g., '29 Nov 2026')
  const dm = s.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (dm) {
    const months = {
      Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
      Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
    };
    const m = months[dm[2]];
    if (m) return `${dm[3]}-${m}-${dm[1].padStart(2, '0')}`;
  }
  return null;
}

export function formatShortDate(iso) {
  if (!iso) return 'Unknown';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function resolveDateWindow(preset, customFrom, customTo) {
  if (preset === 'custom') {
    return {
      from: customFrom || '2026-11-01',
      to: customTo || REPORT_REFERENCE_DATE,
      label: `${customFrom || 'Start'} to ${customTo || REPORT_REFERENCE_DATE}`,
    };
  }

  const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
  const end = new Date(`${REPORT_REFERENCE_DATE}T00:00:00`);
  const start = new Date(end);
  start.setDate(end.getDate() - (days - 1));
  const fromIso = start.toISOString().slice(0, 10);

  return {
    from: fromIso,
    to: REPORT_REFERENCE_DATE,
    label: `Last ${days} days (${formatShortDate(fromIso)} – ${formatShortDate(REPORT_REFERENCE_DATE)})`,
  };
}

function inRange(isoDate, from, to) {
  if (!isoDate) return false;
  if (from && isoDate < from) return false;
  if (to && isoDate > to) return false;
  return true;
}

function parseClockMinutes(timeStr) {
  if (!timeStr) return null;
  const m = String(timeStr).match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ampm = m[3]?.toUpperCase();
  if (ampm === 'PM' && hh < 12) hh += 12;
  if (ampm === 'AM' && hh === 12) hh = 0;
  return hh * 60 + mm;
}

/**
 * Compute response/arrival intervals ONLY where real acceptedAt and arrivedAt exist.
 * Never invents missing measurements; clearly tracks unavailable count.
 */
export function computeArrivalMetrics(requests = []) {
  const durations = [];
  let unavailableCount = 0;

  for (const r of requests) {
    if (r.status !== 'Accepted') continue;
    const acc = parseClockMinutes(r.acceptedAt);
    const arr = parseClockMinutes(r.arrivedAt);
    if (acc != null && arr != null && arr >= acc) {
      durations.push({ id: r.id, minutes: arr - acc, acceptedAt: r.acceptedAt, arrivedAt: r.arrivedAt });
    } else {
      unavailableCount += 1;
    }
  }

  if (durations.length === 0) {
    return {
      hasData: false,
      avgMinutes: null,
      minMinutes: null,
      maxMinutes: null,
      sampleCount: 0,
      unavailableCount,
      samples: [],
    };
  }

  const totalMin = durations.reduce((s, d) => s + d.minutes, 0);
  return {
    hasData: true,
    avgMinutes: Math.round(totalMin / durations.length),
    minMinutes: Math.min(...durations.map((d) => d.minutes)),
    maxMinutes: Math.max(...durations.map((d) => d.minutes)),
    sampleCount: durations.length,
    unavailableCount,
    samples: durations,
  };
}

export function buildReportsAnalytics({
  requestHistory = [],
  liveRequests = [],
  patients = [],
  rooms = [],
  erBeds = [],
  capacity,
  invoices = [],
  vehicles = [],
  dateWindow,
}) {
  const { from, to } = dateWindow;

  // 1. Date-filtered records
  const filteredHistory = requestHistory.filter((r) => inRange(r.receivedIsoDate, from, to));
  const filteredPatients = patients.filter((p) => {
    const iso = extractIsoDate(p.admissionDateTime || p.handoverDateTime) || REPORT_REFERENCE_DATE;
    return inRange(iso, from, to);
  });
  const filteredInvoices = invoices.filter((inv) => {
    const iso = extractIsoDate(inv.invoiceDate) || REPORT_REFERENCE_DATE;
    return inRange(iso, from, to);
  });

  // 2. Emergency Response Analytics
  const acceptedCount = filteredHistory.filter((r) => r.decision === 'Accepted').length;
  const declinedCount = filteredHistory.filter((r) => r.decision === 'Declined').length;
  const cancelledCount = filteredHistory.filter((r) => r.decision === 'Cancelled').length;
  const expiredCount = filteredHistory.filter((r) => r.decision === 'Expired').length;
  const completedCases = filteredHistory.filter((r) => r.isCompleted).length;

  // Requests over time
  const reqByDateMap = new Map();
  for (const r of filteredHistory) {
    const d = r.receivedIsoDate || REPORT_REFERENCE_DATE;
    reqByDateMap.set(d, (reqByDateMap.get(d) || 0) + 1);
  }
  const requestsOverTime = [...reqByDateMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([iso, count]) => ({
      iso,
      label: formatShortDate(iso),
      value: count,
      detail: `${count} request${count === 1 ? '' : 's'} on ${formatShortDate(iso)}`,
    }));

  // Severity distribution
  const severityCounts = ['Critical', 'Serious', 'Stable'].map((sev) => ({
    label: sev,
    count: filteredHistory.filter((r) => r.severity === sev).length,
  }));

  // Case outcomes distribution
  const outcomeMap = new Map();
  for (const r of filteredHistory) {
    const label = r.finalOutcome || 'Not recorded';
    outcomeMap.set(label, (outcomeMap.get(label) || 0) + 1);
  }
  const outcomeDistribution = [...outcomeMap.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  // Ambulance utilization from filtered requests
  const ambCountMap = new Map();
  for (const r of filteredHistory) {
    if (!r.ambulanceId) continue;
    ambCountMap.set(r.ambulanceId, (ambCountMap.get(r.ambulanceId) || 0) + 1);
  }
  const ambulanceActivity = [...ambCountMap.entries()]
    .map(([id, cases]) => ({ id, cases }))
    .sort((a, b) => b.cases - a.cases)
    .slice(0, 6);

  // Actual arrival time metrics (only from live requests with real acceptedAt + arrivedAt)
  const arrivalMetrics = computeArrivalMetrics(liveRequests);

  // 3. Capacity & Resource Analytics (live shared capacity + date-filtered admission/discharge trends)
  const inpatientBeds = rooms.flatMap((r) => r.beds);
  const inpatientBreakdown = {
    total: inpatientBeds.length,
    available: inpatientBeds.filter((b) => b.status === 'Available').length,
    occupied: inpatientBeds.filter((b) => b.status === 'Occupied').length,
    reserved: inpatientBeds.filter((b) => b.status === 'Reserved').length,
    maintenance: inpatientBeds.filter((b) => b.status === 'Under Maintenance').length,
  };
  const erUtilizationPct =
    erBeds.length > 0 ? Math.round((capacity.erOccupied / erBeds.length) * 100) : 0;

  // Ambulance operational status distribution from live fleet
  const fleetStatusMap = new Map();
  for (const v of vehicles) {
    fleetStatusMap.set(v.status, (fleetStatusMap.get(v.status) || 0) + 1);
  }
  const fleetStatusDistribution = [...fleetStatusMap.entries()].map(([status, count]) => ({
    status,
    count,
  }));

  // Admissions & discharges by date
  const admMap = new Map();
  for (const p of filteredPatients) {
    const admIso = extractIsoDate(p.admissionDateTime || p.handoverDateTime) || REPORT_REFERENCE_DATE;
    const entry = admMap.get(admIso) || { admitted: 0, discharged: 0 };
    entry.admitted += 1;
    admMap.set(admIso, entry);

    if (p.status === 'Discharged' && p.dischargedAt) {
      const disIso = extractIsoDate(p.dischargedAt);
      if (disIso && inRange(disIso, from, to)) {
        const disEntry = admMap.get(disIso) || { admitted: 0, discharged: 0 };
        disEntry.discharged += 1;
        admMap.set(disIso, disEntry);
      }
    }
  }
  const admissionTrends = [...admMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([iso, counts]) => ({
      iso,
      label: formatShortDate(iso),
      admitted: counts.admitted,
      discharged: counts.discharged,
    }));

  // 4. Financial Analytics (INR)
  let totalBilled = 0;
  let totalCollected = 0;
  let totalOutstanding = 0;
  let paidInvoices = 0;
  let partialInvoices = 0;
  let unpaidInvoices = 0;

  const methodTotals = Object.fromEntries(PAYMENT_METHODS.map((m) => [m, 0]));
  const billingByDateMap = new Map();

  for (const inv of filteredInvoices) {
    const t = computeInvoiceTotals(inv);
    totalBilled += t.totalAmount;
    totalCollected += t.amountPaid;
    totalOutstanding += t.outstanding;
    if (t.paymentStatus === 'Paid') paidInvoices += 1;
    else if (t.paymentStatus === 'Partial') partialInvoices += 1;
    else unpaidInvoices += 1;

    const invIso = extractIsoDate(inv.invoiceDate) || REPORT_REFERENCE_DATE;
    billingByDateMap.set(invIso, (billingByDateMap.get(invIso) || 0) + t.totalAmount);

    for (const pay of inv.payments || []) {
      if (methodTotals[pay.method] !== undefined) {
        methodTotals[pay.method] += Number(pay.amount) || 0;
      }
    }
  }

  const paymentMethodDistribution = PAYMENT_METHODS.map((method) => ({
    method,
    amount: methodTotals[method] || 0,
  }));

  const billingTrends = [...billingByDateMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([iso, amount]) => ({
      iso,
      label: formatShortDate(iso),
      value: amount,
      detail: `${formatINR(amount)} billed on ${formatShortDate(iso)}`,
    }));

  return {
    kpis: {
      totalRequests: filteredHistory.length,
      acceptedRequests: acceptedCount,
      completedCases,
      totalAdmissions: filteredPatients.filter((p) => p.status !== 'Manual Registration').length,
      bedOccupancyPct: capacity.occupancyPct,
      occupiedBeds: capacity.occupied,
      totalBeds: capacity.total,
      totalBilled,
      totalCollected,
    },
    emergency: {
      acceptedCount,
      declinedCount,
      cancelledCount,
      expiredCount,
      completedCases,
      requestsOverTime,
      severityCounts,
      outcomeDistribution,
      ambulanceActivity,
      arrivalMetrics,
    },
    capacity: {
      inpatientBreakdown,
      erTotal: capacity.erTotal,
      erAvailable: capacity.erAvailable,
      erOccupied: capacity.erOccupied,
      erReserved: capacity.erReserved,
      erMaintenance: capacity.erMaintenance,
      erUtilizationPct,
      categoryBreakdown: capacity.categoryBreakdown,
      fleetTotal: vehicles.length,
      fleetAvailable: vehicles.filter((v) => v.status === 'Available').length,
      fleetStatusDistribution,
      admissionTrends,
    },
    financial: {
      invoiceCount: filteredInvoices.length,
      totalBilled,
      totalCollected,
      totalOutstanding,
      paidInvoices,
      partialInvoices,
      unpaidInvoices,
      paymentMethodDistribution,
      billingTrends,
    },
  };
}

function escapeCsv(val) {
  const s = val == null ? '' : String(val);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildReportsCsv({ hospitalName, generatedAt, dateWindow, analytics }) {
  const rows = [
    ['MediResQ Hospital Operational & Financial Report'],
    ['Hospital', hospitalName],
    ['Generated At', generatedAt],
    ['Selected Date Range', dateWindow.label],
    [],
    ['SECTION 1: EXECUTIVE SUMMARY KPIs', 'Value'],
    ['Total Emergency Requests (in range)', analytics.kpis.totalRequests],
    ['Accepted Requests (in range)', analytics.kpis.acceptedRequests],
    ['Completed Emergency Cases (in range)', analytics.kpis.completedCases],
    ['Total Patient Admissions (in range)', analytics.kpis.totalAdmissions],
    ['Current Bed Occupancy (live)', `${analytics.kpis.bedOccupancyPct}% (${analytics.kpis.occupiedBeds}/${analytics.kpis.totalBeds})`],
    ['Total Billed Amount (INR)', analytics.kpis.totalBilled],
    ['Total Payments Collected (INR)', analytics.kpis.totalCollected],
    ['Outstanding Balance (INR)', analytics.financial.totalOutstanding],
    [],
    ['SECTION 2: EMERGENCY DECISIONS', 'Count'],
    ['Accepted', analytics.emergency.acceptedCount],
    ['Declined', analytics.emergency.declinedCount],
    ['Cancelled', analytics.emergency.cancelledCount],
    ['Expired', analytics.emergency.expiredCount],
    [
      'Average Acceptance-to-Arrival Time (recorded timestamps only)',
      analytics.emergency.arrivalMetrics.hasData
        ? `${analytics.emergency.arrivalMetrics.avgMinutes} min (${analytics.emergency.arrivalMetrics.sampleCount} recorded)`
        : 'Unavailable',
    ],
    [],
    ['SECTION 3: ROOM & BED CAPACITY (LIVE)', 'Occupied', 'Available', 'Total'],
    ...analytics.capacity.categoryBreakdown.map((c) => [c.category, c.occupied, c.available, c.total]),
    ['Emergency Room', analytics.capacity.erOccupied, analytics.capacity.erAvailable, analytics.capacity.erTotal],
    [],
    ['SECTION 4: FINANCIAL PAYMENT METHODS (INR)', 'Collected Amount (INR)'],
    ...analytics.financial.paymentMethodDistribution.map((m) => [m.method, m.amount]),
  ];

  return rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
}
