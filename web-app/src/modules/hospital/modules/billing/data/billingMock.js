// Reconciled synthetic demonstration billing & payment records for City Care Multispeciality Hospital.
// Every invoice links to an existing patient and admission reference in patientsMock.js / bedsMock.js.
// Pricing uses illustrative demo rates aligned with ROOM_CATEGORIES in bedsMock.js.
// Clearly labeled demonstration records only — no real bank, card, or UPI processing.

export const HOSPITAL_BILLING_INFO = {
  name: 'City Care Multispeciality Hospital',
  address: '142 EM Bypass, Salt Lake Sector III, Kolkata, West Bengal 700106',
  phone: '+91 33 4021 8800',
  email: 'billing-demo@citycarehospital.example',
  registrationNote: 'Demo Billing Desk · Synthetic Records Only',
};

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank transfer'];

export const CHARGE_CATEGORIES = [
  'Room & Bed Charges',
  'Emergency Department Charges',
  'Treatment / Service Charges',
  'Other Hospital Charges',
];

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function computeInvoiceTotals(invoice) {
  const items = Array.isArray(invoice?.items) ? invoice.items : [];
  const payments = Array.isArray(invoice?.payments) ? invoice.payments : [];

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const taxRate = Number(invoice?.taxRate) || 0;
  const taxAmount = taxRate > 0 ? Math.round(subtotal * taxRate) : 0;
  const totalAmount = subtotal + taxAmount;
  const amountPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const outstanding = Math.max(0, totalAmount - amountPaid);

  let paymentStatus = 'Unpaid';
  if (totalAmount > 0 && outstanding === 0) paymentStatus = 'Paid';
  else if (amountPaid > 0 && outstanding > 0) paymentStatus = 'Partial';

  return {
    subtotal,
    taxRate,
    taxAmount,
    totalAmount,
    amountPaid,
    outstanding,
    paymentStatus,
  };
}

export const INITIAL_INVOICES = [
  {
    id: 'INV-2026-1006',
    patientId: 'PAT-1187',
    admissionRef: 'ER-ADM-01',
    emergencyRef: 'ER-24075',
    invoiceDate: '29 Nov 2026',
    roomCategorySnapshot: 'Emergency Room · ER-B01',
    taxRate: 0,
    notes: 'Active Emergency Room resuscitation & cardiac coordination charges (Demo).',
    items: [
      {
        id: 'CHG-601',
        category: 'Emergency Department Charges',
        description: 'Resuscitation Bay 1 (ER-B01) Emergency Care Unit',
        qty: 1,
        unitPrice: 4500,
      },
      {
        id: 'CHG-602',
        category: 'Treatment / Service Charges',
        description: 'Acute Cardiac Stabilization & Continuous Monitoring',
        qty: 1,
        unitPrice: 5200,
      },
      {
        id: 'CHG-603',
        category: 'Other Hospital Charges',
        description: 'Emergency Intake Consumables & Oxygen Support',
        qty: 1,
        unitPrice: 1500,
      },
    ],
    payments: [],
  },
  {
    id: 'INV-2026-1005',
    patientId: 'PAT-1191',
    admissionRef: 'ADM-1191',
    emergencyRef: 'ER-24070',
    invoiceDate: '29 Nov 2026',
    roomCategorySnapshot: 'General (Double-bed) · G-17-A',
    taxRate: 0,
    notes: 'Orthopaedic ward admission following ambulance handover (Demo).',
    items: [
      {
        id: 'CHG-501',
        category: 'Room & Bed Charges',
        description: 'General Ward Double-bed (Room G-17 · Bed G-17-A)',
        qty: 1,
        unitPrice: 1200,
      },
      {
        id: 'CHG-502',
        category: 'Emergency Department Charges',
        description: 'Emergency Trauma Triage & Initial Stabilization',
        qty: 1,
        unitPrice: 2200,
      },
      {
        id: 'CHG-503',
        category: 'Treatment / Service Charges',
        description: 'Shoulder Immobilization & Orthopaedic Care',
        qty: 1,
        unitPrice: 3400,
      },
    ],
    payments: [],
  },
  {
    id: 'INV-2026-1004',
    patientId: 'PAT-1192',
    admissionRef: 'ADM-1192',
    emergencyRef: 'ER-24071',
    invoiceDate: '29 Nov 2026',
    roomCategorySnapshot: 'Elite (Double-bed) · 204-A',
    taxRate: 0,
    notes: 'Cardiology inpatient admission; advance deposit collected (Demo).',
    items: [
      {
        id: 'CHG-401',
        category: 'Room & Bed Charges',
        description: 'Elite Double-bed Room (Room 204 · Bed 204-A)',
        qty: 2,
        unitPrice: 4200,
      },
      {
        id: 'CHG-402',
        category: 'Emergency Department Charges',
        description: 'Emergency Cardiac Intake & Triage Coordination',
        qty: 1,
        unitPrice: 3500,
      },
      {
        id: 'CHG-403',
        category: 'Treatment / Service Charges',
        description: 'Cardiology Ward Monitoring & Nursing Care',
        qty: 1,
        unitPrice: 6000,
      },
      {
        id: 'CHG-404',
        category: 'Other Hospital Charges',
        description: 'Admission Kit & Monitoring Consumables',
        qty: 1,
        unitPrice: 1300,
      },
    ],
    payments: [
      {
        id: 'PAY-9003',
        amount: 6000,
        method: 'UPI',
        reference: 'DEMO-UPI-291104',
        date: '29 Nov 2026',
        note: 'Initial admission deposit',
      },
      {
        id: 'PAY-9004',
        amount: 4000,
        method: 'Cash',
        reference: 'CASH-RCPT-412',
        date: '29 Nov 2026',
        note: 'Second partial installment',
      },
    ],
  },
  {
    id: 'INV-2026-1003',
    patientId: 'PAT-1190',
    admissionRef: 'ADM-1190',
    emergencyRef: 'ER-24069',
    invoiceDate: '29 Nov 2026',
    roomCategorySnapshot: 'Premium (Single-bed) · 501-A',
    taxRate: 0,
    notes: 'Premium suite inpatient billing; partial bank transfer received (Demo).',
    items: [
      {
        id: 'CHG-301',
        category: 'Room & Bed Charges',
        description: 'Premium Single-bed Suite (Room 501 · Bed 501-A)',
        qty: 2,
        unitPrice: 8500,
      },
      {
        id: 'CHG-302',
        category: 'Emergency Department Charges',
        description: 'Emergency Respiratory Intake & Stabilization',
        qty: 1,
        unitPrice: 2800,
      },
      {
        id: 'CHG-303',
        category: 'Treatment / Service Charges',
        description: 'Respiratory Support & Inpatient Monitoring',
        qty: 1,
        unitPrice: 4500,
      },
      {
        id: 'CHG-304',
        category: 'Other Hospital Charges',
        description: 'Nebulization Consumables & Attendant Services',
        qty: 1,
        unitPrice: 1200,
      },
    ],
    payments: [
      {
        id: 'PAY-9002',
        amount: 15000,
        method: 'Bank transfer',
        reference: 'DEMO-NEFT-884120',
        date: '29 Nov 2026',
        note: 'Advance suite deposit via NEFT',
      },
    ],
  },
  {
    id: 'INV-2026-1002',
    patientId: 'PAT-1181',
    admissionRef: 'ADM-1181',
    emergencyRef: 'ER-24055',
    invoiceDate: '28 Nov 2026',
    roomCategorySnapshot: 'Normal (Double-bed) · N-108-B',
    taxRate: 0,
    notes: 'Settled in full by card at hospital billing desk (Demo).',
    items: [
      {
        id: 'CHG-201',
        category: 'Room & Bed Charges',
        description: 'Normal Ward Double-bed (Room N-108 · Bed N-108-B)',
        qty: 2,
        unitPrice: 2400,
      },
      {
        id: 'CHG-202',
        category: 'Emergency Department Charges',
        description: 'Emergency Intake & Trauma Assessment',
        qty: 1,
        unitPrice: 1500,
      },
      {
        id: 'CHG-203',
        category: 'Treatment / Service Charges',
        description: 'Ankle Stabilization & Laceration Dressing',
        qty: 1,
        unitPrice: 3200,
      },
      {
        id: 'CHG-204',
        category: 'Other Hospital Charges',
        description: 'Ward Dressing Supplies & Documentation',
        qty: 1,
        unitPrice: 900,
      },
    ],
    payments: [
      {
        id: 'PAY-9001',
        amount: 10400,
        method: 'Card',
        reference: 'DEMO-POS-7741',
        date: '28 Nov 2026',
        note: 'Full settlement at billing counter',
      },
    ],
  },
  {
    id: 'INV-2026-1001',
    patientId: 'PAT-1188',
    admissionRef: 'ADM-1188',
    emergencyRef: 'ER-24064',
    invoiceDate: '28 Nov 2026',
    roomCategorySnapshot: 'Normal (Double-bed) · N-108-A (Released)',
    taxRate: 0,
    notes: 'Final discharge invoice for discharged patient PAT-1188 (Demo).',
    items: [
      {
        id: 'CHG-101',
        category: 'Room & Bed Charges',
        description: 'Normal Ward Double-bed (Room N-108 · Bed N-108-A)',
        qty: 1,
        unitPrice: 2400,
      },
      {
        id: 'CHG-102',
        category: 'Emergency Department Charges',
        description: 'Emergency Triage & Hydration Intake',
        qty: 1,
        unitPrice: 1500,
      },
      {
        id: 'CHG-103',
        category: 'Treatment / Service Charges',
        description: 'General Medicine Observation & Fluid Support',
        qty: 1,
        unitPrice: 1800,
      },
    ],
    payments: [
      {
        id: 'PAY-9000',
        amount: 5700,
        method: 'UPI',
        reference: 'DEMO-UPI-281198',
        date: '28 Nov 2026',
        note: 'Final settlement at discharge',
      },
    ],
  },
];
