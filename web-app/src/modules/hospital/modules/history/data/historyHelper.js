// Additive historical archive records (Cancelled / Expired / earlier Declined demo cases)
// and pure derivation helpers that unify live HospitalEmergencyContext requests +
// HospitalDataContext patients without duplicating any patient or request record.

export const INITIAL_ARCHIVED_REQUESTS = [
  {
    id: 'ER-24068',
    patientId: null,
    patientName: 'Suresh Mondal (Demo)',
    age: 52,
    gender: 'Male',
    contact: '+91 98301 77612',
    emergencyType: 'Cardiac Emergency',
    symptoms: ['Palpitations', 'Mild chest discomfort'],
    severity: 'Serious',
    ambulanceId: 'AMB-06',
    ambulanceVehicleType: 'BLS (Basic Life Support)',
    ambulanceDriver: 'Arindam Pal',
    location: 'Behala Chowrasta',
    notes: 'Ambulance crew cancelled request en route after family opted for closer local clinic.',
    receivedIsoDate: '2026-11-28',
    receivedAt: '28 Nov 2026 · 14:12',
    reviewedAt: '28 Nov 2026 · 14:13',
    decision: 'Cancelled',
    decisionAt: '28 Nov 2026 · 14:15',
    decisionReason: 'Cancelled by dispatch before acceptance — patient redirected to closer clinic.',
    finalOutcome: 'Cancelled prior to intake',
    isCompleted: false,
    sourceLabel: 'Demo Historical Archive',
  },
  {
    id: 'ER-24066',
    patientId: null,
    patientName: 'Unknown (female, ~35)',
    age: null,
    gender: 'Female',
    contact: null,
    emergencyType: 'Trauma & Orthopedics',
    symptoms: ['Minor head bruise', 'Dizziness'],
    severity: 'Stable',
    ambulanceId: 'AMB-10',
    ambulanceVehicleType: 'BLS (Basic Life Support)',
    ambulanceDriver: 'Raju Das',
    location: 'Howrah Bridge Approach',
    notes: 'Request timed out during peak shift handover window and auto-routed by platform.',
    receivedIsoDate: '2026-11-27',
    receivedAt: '27 Nov 2026 · 21:40',
    reviewedAt: null,
    decision: 'Expired',
    decisionAt: '27 Nov 2026 · 21:45',
    decisionReason: 'No hospital response within 5-minute SLA window; auto-forwarded to partner hospital.',
    finalOutcome: 'Expired · Auto-forwarded',
    isCompleted: false,
    sourceLabel: 'Demo Historical Archive',
  },
  {
    id: 'ER-24062',
    patientId: null,
    patientName: 'Prakash Shaw (Demo)',
    age: 60,
    gender: 'Male',
    contact: null,
    emergencyType: 'Neurological Emergency',
    symptoms: ['Sudden vertigo', 'Nausea'],
    severity: 'Serious',
    ambulanceId: 'AMB-04',
    ambulanceVehicleType: 'ALS (Advanced Life Support)',
    ambulanceDriver: 'Subhajit Roy',
    location: 'Dunlop Crossing',
    notes: 'CT scanner undergoing scheduled calibration; hospital declined to avoid delay.',
    receivedIsoDate: '2026-11-26',
    receivedAt: '26 Nov 2026 · 19:05',
    reviewedAt: '26 Nov 2026 · 19:06',
    decision: 'Declined',
    decisionAt: '26 Nov 2026 · 19:07',
    decisionReason: 'Neuro-imaging unit unavailable due to calibration; forwarded to partner neuro centre.',
    finalOutcome: 'Declined · Forwarded',
    isCompleted: false,
    sourceLabel: 'Demo Historical Archive',
  },
];

function extractIsoDate(stamp) {
  if (!stamp) return '2026-11-29';
  const s = String(stamp);
  if (s.includes('26 Nov 2026')) return '2026-11-26';
  if (s.includes('27 Nov 2026')) return '2026-11-27';
  if (s.includes('28 Nov 2026')) return '2026-11-28';
  if (s.includes('29 Nov 2026')) return '2026-11-29';
  const isoMatch = s.match(/\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return isoMatch[0];
  return '2026-11-29';
}

function deriveOutcomeFromPatient(patient, emergencyStage) {
  if (patient) {
    if (patient.erStatus === 'Discharged' || patient.status === 'Discharged') {
      return { label: 'Discharged', isCompleted: true };
    }
    if (patient.erStatus === 'Transferred') {
      return { label: 'Transferred', isCompleted: true };
    }
    if (patient.erStatus === 'Admitted to Inpatient Care' || patient.status === 'Admitted') {
      return {
        label: patient.department
          ? `Admitted · ${patient.department}`
          : 'Admitted to Inpatient Care',
        isCompleted: true,
      };
    }
    if (patient.erStatus) {
      return { label: `ER · ${patient.erStatus}`, isCompleted: false };
    }
  }
  if (emergencyStage === 'Received') return { label: 'Handover Completed', isCompleted: true };
  if (emergencyStage) return { label: `Active · ${emergencyStage}`, isCompleted: false };
  return { label: 'In Progress', isCompleted: false };
}

function buildTimeline({ req, patient, archived }) {
  const events = [];

  if (archived) {
    events.push({
      stage: 'Request received',
      timestamp: archived.receivedAt,
      detail: `Received from ${archived.ambulanceId || 'Ambulance unit'} (${archived.location || 'Location not provided'}).`,
    });
    if (archived.reviewedAt) {
      events.push({
        stage: 'Hospital reviewed request',
        timestamp: archived.reviewedAt,
        detail: 'Intake desk reviewed emergency request details.',
      });
    }
    events.push({
      stage: archived.decision,
      timestamp: archived.decisionAt || 'Timestamp unavailable',
      detail: archived.decisionReason || `Request marked ${archived.decision}.`,
    });
    return events;
  }

  if (req) {
    events.push({
      stage: 'Request received',
      timestamp: req.received ? `29 Nov 2026 (${req.received})` : 'Timestamp unavailable',
      detail: `Incoming ${req.emergencyType || req.condition || 'emergency'} via ${req.incomingAmbulance?.id || 'ambulance'}.`,
    });
    if (req.erChecked) {
      events.push({
        stage: 'Hospital reviewed request',
        timestamp: req.acceptedAt ? `29 Nov 2026 · ${req.acceptedAt}` : 'Recorded during triage check',
        detail: 'ER availability check completed by hospital intake team.',
      });
    }
    if (req.status === 'Accepted') {
      events.push({
        stage: 'Accepted',
        timestamp: req.acceptedAt ? `29 Nov 2026 · ${req.acceptedAt}` : 'Timestamp unavailable',
        detail: req.reservedErBay
          ? `Accepted and reserved ${req.reservedErBay.id} (${req.reservedErBay.type}).`
          : 'Accepted by hospital intake desk.',
      });
    } else if (req.status === 'Rejected') {
      events.push({
        stage: 'Declined',
        timestamp: 'Recorded on decision',
        detail: req.rejectionReason || 'Declined and redirect notification issued.',
      });
    }
    if (req.arrivedAt) {
      events.push({
        stage: 'Ambulance arrival',
        timestamp: `29 Nov 2026 · ${req.arrivedAt}`,
        detail: `${req.incomingAmbulance?.id || 'Ambulance'} arrived at hospital emergency gate.`,
      });
    }
    if (req.handoverAt || patient?.handoverDateTime) {
      events.push({
        stage: 'Patient handover',
        timestamp: req.handoverAt ? `29 Nov 2026 · ${req.handoverAt}` : patient.handoverDateTime,
        detail: 'Confirmed ambulance-to-hospital patient handover.',
      });
    }
  } else if (patient) {
    if (patient.handoverDateTime) {
      events.push({
        stage: 'Patient handover',
        timestamp: patient.handoverDateTime,
        detail: `Confirmed handover from ${patient.ambulanceId || 'ambulance unit'}.`,
      });
    }
  }

  if (patient && Array.isArray(patient.erHistory) && patient.erHistory.length > 0) {
    for (const h of patient.erHistory) {
      events.push({
        stage: h.status,
        timestamp: h.timestamp || 'Timestamp unavailable',
        detail: h.note || 'Operational status recorded.',
      });
    }
  } else if (patient?.admissionDateTime) {
    events.push({
      stage: patient.status === 'Discharged' ? 'Discharged' : 'Admitted',
      timestamp: patient.dischargedAt || patient.admissionDateTime,
      detail: patient.roomBed ? `Room/Bed: ${patient.roomBed}` : 'Patient record updated.',
    });
  }

  return events;
}

/**
 * Derive unified, deduplicated historical request records from:
 * 1) Live HospitalEmergencyContext requests (Accepted & Rejected/Declined — never Pending)
 * 2) HospitalDataContext patients with an emergencyRef not already covered by (1)
 * 3) Additive archivedRequests (Cancelled, Expired, earlier Declined demo records)
 */
export function buildRequestHistory({ requests = [], patients = [], archivedRequests = [] }) {
  const patientsByRef = new Map();
  for (const p of patients) {
    if (p.emergencyRef) {
      patientsByRef.set(p.emergencyRef.toUpperCase(), p);
    }
  }

  const seenIds = new Set();
  const records = [];

  // 1. Live non-Pending requests from HospitalEmergencyContext
  for (const req of requests) {
    if (req.status === 'Pending') continue;
    const key = req.id.toUpperCase();
    seenIds.add(key);

    // Only link a patient record if the request was Accepted (never link a Declined request to an unrelated patient)
    const linkedPatient = req.status === 'Accepted' ? patientsByRef.get(key) || null : null;
    const decision = req.status === 'Rejected' ? 'Declined' : req.status;

    const outcomeInfo =
      decision === 'Declined'
        ? { label: 'Declined · Forwarded', isCompleted: false }
        : deriveOutcomeFromPatient(linkedPatient, req.emergencyStage);

    records.push({
      id: req.id,
      patientId: linkedPatient?.id || null,
      patientName: linkedPatient?.name || req.patient || 'Unknown Patient',
      age: linkedPatient?.age ?? req.age ?? null,
      gender: linkedPatient?.gender || req.gender || null,
      contact: linkedPatient?.contact || req.contact || null,
      emergencyType: req.emergencyType || req.condition || 'Emergency Case',
      symptoms: Array.isArray(req.symptoms) ? req.symptoms : [],
      severity: linkedPatient?.severity || req.severity || 'Serious',
      ambulanceId: req.incomingAmbulance?.id || linkedPatient?.ambulanceId || null,
      ambulanceVehicleType: req.incomingAmbulance?.vehicleType || null,
      ambulanceDriver: req.incomingAmbulance?.driver || null,
      location: req.location || linkedPatient?.incidentLocation || null,
      notes: req.notes || linkedPatient?.ambulanceNotes || null,
      receivedIsoDate: '2026-11-29',
      receivedAt: req.received ? `29 Nov 2026 (${req.received})` : '29 Nov 2026',
      decision,
      decisionAt:
        decision === 'Accepted'
          ? req.acceptedAt
            ? `29 Nov 2026 · ${req.acceptedAt}`
            : 'Timestamp unavailable'
          : '29 Nov 2026 · Logged on decline',
      decisionReason:
        decision === 'Declined'
          ? req.rejectionReason || 'Declined by hospital intake desk.'
          : req.reservedErBay
            ? `Accepted · Reserved ${req.reservedErBay.id} (${req.reservedErBay.type})`
            : 'Accepted by hospital intake desk.',
      ambulanceNotification: req.ambulanceNotification || null,
      finalOutcome: outcomeInfo.label,
      isCompleted: outcomeInfo.isCompleted,
      activeStage: decision === 'Accepted' && req.emergencyStage !== 'Received' ? req.emergencyStage : null,
      sourceLabel: 'Live Emergency Sync',
      timeline: buildTimeline({ req, patient: linkedPatient }),
    });
  }

  // 2. Completed / historical emergency patients from HospitalDataContext not in live requests
  for (const p of patients) {
    if (!p.emergencyRef) continue;
    const key = p.emergencyRef.toUpperCase();
    if (seenIds.has(key)) continue;
    seenIds.add(key);

    const outcomeInfo = deriveOutcomeFromPatient(p, 'Received');
    const isoDate = extractIsoDate(p.handoverDateTime || p.admissionDateTime);

    records.push({
      id: p.emergencyRef,
      patientId: p.id,
      patientName: p.name || 'Unknown Patient',
      age: p.age ?? null,
      gender: p.gender || null,
      contact: p.contact || null,
      emergencyType: p.emergencyType || 'Emergency Case',
      symptoms: Array.isArray(p.symptoms) ? p.symptoms : [],
      severity: p.severity || 'Serious',
      ambulanceId: p.ambulanceId || null,
      ambulanceVehicleType: null,
      ambulanceDriver: null,
      location: p.incidentLocation || null,
      notes: p.ambulanceNotes || null,
      receivedIsoDate: isoDate,
      receivedAt: p.handoverDateTime || p.admissionDateTime || 'Timestamp unavailable',
      decision: 'Accepted',
      decisionAt: p.handoverDateTime || 'Not recorded separately',
      decisionReason: 'Accepted and confirmed through ambulance handover.',
      ambulanceNotification: null,
      finalOutcome: outcomeInfo.label,
      isCompleted: outcomeInfo.isCompleted,
      activeStage: null,
      sourceLabel: 'Shared Patient Record',
      timeline: buildTimeline({ patient: p }),
    });
  }

  // 3. Additive archived requests (Cancelled / Expired / earlier Declined demo records)
  for (const arch of archivedRequests) {
    const key = arch.id.toUpperCase();
    if (seenIds.has(key)) continue;
    seenIds.add(key);

    records.push({
      ...arch,
      ambulanceNotification: null,
      activeStage: null,
      timeline: buildTimeline({ archived: arch }),
    });
  }

  // Sort newest date first, then request ID descending
  return records.sort((a, b) => {
    if (a.receivedIsoDate !== b.receivedIsoDate) {
      return b.receivedIsoDate.localeCompare(a.receivedIsoDate);
    }
    return b.id.localeCompare(a.id);
  });
}

export function computeHistorySummary(records) {
  return {
    total: records.length,
    accepted: records.filter((r) => r.decision === 'Accepted').length,
    declined: records.filter((r) => r.decision === 'Declined').length,
    cancelled: records.filter((r) => r.decision === 'Cancelled').length,
    expired: records.filter((r) => r.decision === 'Expired').length,
    completed: records.filter((r) => r.isCompleted).length,
  };
}

function escapeCsvCell(value) {
  const str = value == null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildHistoryCsv(records) {
  const headers = [
    'Request ID',
    'Patient ID',
    'Patient Name',
    'Emergency Type',
    'Severity',
    'Ambulance ID',
    'Received Date/Time',
    'Hospital Decision',
    'Decision Timestamp',
    'Decision / Decline Reason',
    'Final Outcome',
    'Record Source',
  ];

  const rows = records.map((r) => [
    r.id,
    r.patientId || 'Not linked',
    r.patientName || 'Unknown',
    r.emergencyType || 'Not provided',
    r.severity || 'Not provided',
    r.ambulanceId || 'Not provided',
    r.receivedAt || 'Not recorded',
    r.decision,
    r.decisionAt || 'Not recorded',
    r.decisionReason || '',
    r.finalOutcome || 'Not available',
    r.sourceLabel || '',
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}
