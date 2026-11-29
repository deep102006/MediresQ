import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useHospitalEmergencies } from './HospitalEmergencyContext.jsx';
import { INITIAL_PATIENTS, ER_STATUSES } from '../modules/patients/data/patientsMock.js';
import { INITIAL_ROOMS, INITIAL_ER_BEDS, ROOM_CATEGORIES } from '../modules/beds/data/bedsMock.js';
import {
  INITIAL_INVOICES,
  PAYMENT_METHODS,
  computeInvoiceTotals,
} from '../modules/billing/data/billingMock.js';
import {
  INITIAL_ARCHIVED_REQUESTS,
  buildRequestHistory,
  computeHistorySummary,
} from '../modules/history/data/historyHelper.js';
import { buildInitialHospitalProfile } from '../modules/profile/data/profileMock.js';

const STORAGE_KEY = 'mediresq-hospital-shared-data-v1';

const HospitalDataContext = createContext(null);

function formatStamp() {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

function normalizePatientRecord(p) {
  const defaultErStatus =
    p.erStatus ||
    (p.status === 'Discharged'
      ? 'Discharged'
      : p.status === 'Admitted' && !p.assignedIsEmergency
        ? 'Admitted to Inpatient Care'
        : p.assignedIsEmergency
          ? 'Under Treatment'
          : 'Waiting for Assessment');

  return {
    ...p,
    severity: p.severity || 'Serious',
    erStatus: defaultErStatus,
    triage: p.triage || {
      assessmentStatus: defaultErStatus === 'Waiting for Assessment' ? 'Pending' : 'Completed',
      assessedAt: null,
      notes: null,
    },
    erHistory: Array.isArray(p.erHistory)
      ? p.erHistory
      : [
          {
            status: defaultErStatus,
            timestamp: p.handoverDateTime || p.admissionDateTime || 'Demo record',
            note: 'Initial operational status synchronized.',
          },
        ],
  };
}

function loadInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        Array.isArray(parsed.patients) &&
        Array.isArray(parsed.rooms) &&
        Array.isArray(parsed.erBeds)
      ) {
        return {
          patients: parsed.patients.map(normalizePatientRecord),
          rooms: parsed.rooms,
          erBeds: parsed.erBeds,
          invoices: Array.isArray(parsed.invoices) ? parsed.invoices : INITIAL_INVOICES,
          archivedRequests: Array.isArray(parsed.archivedRequests) ? parsed.archivedRequests : INITIAL_ARCHIVED_REQUESTS,
          hospitalProfile: parsed.hospitalProfile && parsed.hospitalProfile.hospitalId ? parsed.hospitalProfile : buildInitialHospitalProfile(),
        };
      }
    }
  } catch {
    // Fallback to reconciled synthetic demo records
  }

  return {
    patients: INITIAL_PATIENTS.map(normalizePatientRecord),
    rooms: INITIAL_ROOMS,
    erBeds: INITIAL_ER_BEDS,
    invoices: INITIAL_INVOICES,
    archivedRequests: INITIAL_ARCHIVED_REQUESTS,
    hospitalProfile: buildInitialHospitalProfile(),
  };
}

function formatBedLabel({ isEmergency, room, bed }) {
  return isEmergency ? `Emergency Room · ${bed.id}` : `${room.category} · ${bed.id}`;
}

function appendHistory(patient, status, note, timestamp) {
  const existing = Array.isArray(patient.erHistory) ? patient.erHistory : [];
  return [...existing, { status, timestamp, note }];
}

export function HospitalDataProvider({ children }) {
  const initial = useMemo(() => loadInitialData(), []);
  const { requests } = useHospitalEmergencies();

  const [patients, setPatients] = useState(initial.patients);
  const [rooms, setRooms] = useState(initial.rooms);
  const [erBeds, setErBeds] = useState(initial.erBeds);
  const [invoices, setInvoices] = useState(initial.invoices);
  const [archivedRequests] = useState(initial.archivedRequests);
  const [hospitalProfile, setHospitalProfile] = useState(initial.hospitalProfile);

  // Persist synthetic operational demo state across navigation and refreshes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ patients, rooms, erBeds, invoices, archivedRequests, hospitalProfile }));
    } catch {
      // Ignore storage access errors
    }
  }, [patients, rooms, erBeds, invoices, archivedRequests, hospitalProfile]);

  // Automatic Handover Sync (from confirmed hospital handovers ONLY):
  // Never adds Pending, Accepted-En-Route, Arrived, or Handover-Pending requests.
  // Adds the patient once to both Patients & Admissions and the Emergency Room queue.
  useEffect(() => {
    const completedHandovers = requests.filter(
      (r) => r.status === 'Accepted' && r.emergencyStage === 'Received'
    );
    if (completedHandovers.length === 0) return;

    setPatients((prev) => {
      const existingRefs = new Set(
        prev.map((p) => (p.emergencyRef || '').toUpperCase()).filter(Boolean)
      );

      const additions = [];
      for (const req of completedHandovers) {
        if (existingRefs.has(req.id.toUpperCase())) continue;

        const suffix = req.id.replace(/\D/g, '').slice(-4) || String(Date.now()).slice(-4);
        const stamp = formatStamp();
        const handoverStamp = req.handoverAt ? `Today · ${req.handoverAt}` : stamp;

        additions.push({
          id: `PAT-${suffix}`,
          name: req.patient || 'Unknown Patient',
          age: req.age ?? null,
          gender: req.gender || null,
          contact: req.contact || null,
          bloodGroup: null,
          allergies: null,
          emergencyType: req.emergencyType || req.condition || 'Emergency Case',
          symptoms: Array.isArray(req.symptoms) ? req.symptoms : [],
          incidentLocation: req.location || null,
          emergencyRef: req.id,
          ambulanceId: req.incomingAmbulance?.id || null,
          ambulanceNotes: req.notes || null,
          handoverDateTime: handoverStamp,
          admissionDateTime: stamp,
          dischargedAt: null,
          status: 'Emergency',
          severity: req.severity || 'Serious',
          erStatus: 'Waiting for Assessment',
          triage: {
            assessmentStatus: 'Pending',
            assessedAt: null,
            notes: null,
          },
          erHistory: [
            {
              status: 'Waiting for Assessment',
              timestamp: handoverStamp,
              note: `Added to ER queue after confirmed ambulance handover${req.incomingAmbulance?.id ? ` (${req.incomingAmbulance.id})` : ''}.`,
            },
          ],
          department: 'Emergency Medicine',
          assignedBedId: null,
          assignedRoomNumber: null,
          assignedIsEmergency: false,
          roomBed: null,
          registrationSource: 'Handover Auto-Sync',
        });
      }

      return additions.length > 0 ? [...additions, ...prev] : prev;
    });
  }, [requests]);

  // Helper to locate a bed in rooms or erBeds
  const findBed = (target) => {
    if (!target) return null;
    if (target.isEmergency) {
      const bed = erBeds.find((b) => b.id === target.bedId);
      return bed ? { isEmergency: true, room: null, bed } : null;
    }
    const room = rooms.find((r) => r.roomNumber === target.roomNumber);
    const bed = room?.beds.find((b) => b.id === target.bedId);
    return room && bed ? { isEmergency: false, room, bed } : null;
  };

  // Atomic helper: assign an Available bed to an admitted/emergency patient (no double-assignment)
  const assignBedToPatient = (patientId, target) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };
    if (patient.status !== 'Admitted' && patient.status !== 'Emergency') {
      return { ok: false, message: 'Only active Admitted or Emergency patients can be assigned a bed.' };
    }
    if (patient.assignedBedId) {
      return {
        ok: false,
        message: `${patient.name} is already assigned to ${patient.assignedBedId}. Use "Change Bed" to transfer.`,
      };
    }

    const found = findBed(target);
    if (!found) return { ok: false, message: 'Selected bed was not found.' };
    if (found.bed.status !== 'Available') {
      return {
        ok: false,
        message: `Bed ${found.bed.id} is currently "${found.bed.status}" and cannot be assigned.`,
      };
    }

    const label = formatBedLabel(found);
    const admissionRef = `ADM-${patient.id.replace(/\D/g, '')}`;
    const stamp = formatStamp();

    if (found.isEmergency) {
      setErBeds((prev) =>
        prev.map((b) =>
          b.id === found.bed.id
            ? {
                ...b,
                status: 'Occupied',
                patientId: patient.id,
                patientName: patient.name,
                admissionRef,
                emergencyRef: patient.emergencyRef || null,
                maintenanceNote: null,
              }
            : b
        )
      );
    } else {
      setRooms((prev) =>
        prev.map((r) =>
          r.roomNumber === found.room.roomNumber
            ? {
                ...r,
                beds: r.beds.map((b) =>
                  b.id === found.bed.id
                    ? {
                        ...b,
                        status: 'Occupied',
                        patientId: patient.id,
                        patientName: patient.name,
                        admissionRef,
                        emergencyRef: patient.emergencyRef || null,
                        maintenanceNote: null,
                      }
                    : b
                ),
              }
            : r
        )
      );
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              assignedBedId: found.bed.id,
              assignedRoomNumber: found.isEmergency ? 'ER' : found.room.roomNumber,
              assignedIsEmergency: found.isEmergency,
              roomBed: label,
              erHistory: appendHistory(
                p,
                p.erStatus,
                `Assigned to ${label}${found.isEmergency && found.bed.bayName ? ` (${found.bed.bayName})` : ''}.`,
                stamp
              ),
            }
          : p
      )
    );

    return { ok: true, message: `Assigned ${label} to ${patient.name} (${patient.id}).` };
  };

  // Atomic helper: move an active patient from current bed to a different Available bed
  const changePatientBed = (patientId, newTarget) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };
    if (patient.status !== 'Admitted' && patient.status !== 'Emergency') {
      return { ok: false, message: 'Cannot change bed for a non-active patient.' };
    }

    const nextFound = findBed(newTarget);
    if (!nextFound) return { ok: false, message: 'Target bed was not found.' };
    if (nextFound.bed.status !== 'Available') {
      return {
        ok: false,
        message: `Target bed ${nextFound.bed.id} is "${nextFound.bed.status}" and unavailable.`,
      };
    }

    const oldBedId = patient.assignedBedId;
    const label = formatBedLabel(nextFound);
    const admissionRef = `ADM-${patient.id.replace(/\D/g, '')}`;
    const stamp = formatStamp();

    // Release previous bed (whether inpatient or ER) and occupy new bed atomically
    setRooms((prev) =>
      prev.map((r) => ({
        ...r,
        beds: r.beds.map((b) => {
          if (oldBedId && b.id === oldBedId) {
            return {
              ...b,
              status: 'Available',
              patientId: null,
              patientName: null,
              admissionRef: null,
              emergencyRef: null,
            };
          }
          if (!nextFound.isEmergency && r.roomNumber === nextFound.room.roomNumber && b.id === nextFound.bed.id) {
            return {
              ...b,
              status: 'Occupied',
              patientId: patient.id,
              patientName: patient.name,
              admissionRef,
              emergencyRef: patient.emergencyRef || null,
              maintenanceNote: null,
            };
          }
          return b;
        }),
      }))
    );

    setErBeds((prev) =>
      prev.map((b) => {
        if (oldBedId && b.id === oldBedId) {
          return {
            ...b,
            status: 'Available',
            patientId: null,
            patientName: null,
            admissionRef: null,
            emergencyRef: null,
          };
        }
        if (nextFound.isEmergency && b.id === nextFound.bed.id) {
          return {
            ...b,
            status: 'Occupied',
            patientId: patient.id,
            patientName: patient.name,
            admissionRef,
            emergencyRef: patient.emergencyRef || null,
            maintenanceNote: null,
          };
        }
        return b;
      })
    );

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              assignedBedId: nextFound.bed.id,
              assignedRoomNumber: nextFound.isEmergency ? 'ER' : nextFound.room.roomNumber,
              assignedIsEmergency: nextFound.isEmergency,
              roomBed: label,
              erHistory: appendHistory(
                p,
                p.erStatus,
                oldBedId
                  ? `Moved from ${oldBedId} to ${label} (previous bed released).`
                  : `Assigned to ${label}.`,
                stamp
              ),
            }
          : p
      )
    );

    return {
      ok: true,
      message: oldBedId
        ? `Moved ${patient.name} from ${oldBedId} to ${label}. Previous bed released to Available.`
        : `Assigned ${label} to ${patient.name}.`,
    };
  };

  // Atomic helper: release a patient's assigned bed WITHOUT auto-changing clinical/ER status
  const releasePatientBed = (patientId, reasonNote) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };
    if (!patient.assignedBedId) {
      return { ok: false, message: `${patient.name} does not currently have an assigned bed.` };
    }

    const releasedBedId = patient.assignedBedId;
    const stamp = formatStamp();

    setRooms((prev) =>
      prev.map((r) => ({
        ...r,
        beds: r.beds.map((b) =>
          b.id === releasedBedId || b.patientId === patientId
            ? {
                ...b,
                status: 'Available',
                patientId: null,
                patientName: null,
                admissionRef: null,
                emergencyRef: null,
              }
            : b
        ),
      }))
    );

    setErBeds((prev) =>
      prev.map((b) =>
        b.id === releasedBedId || b.patientId === patientId
          ? {
              ...b,
              status: 'Available',
              patientId: null,
              patientName: null,
              admissionRef: null,
              emergencyRef: null,
            }
          : b
      )
    );

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              assignedBedId: null,
              assignedRoomNumber: null,
              assignedIsEmergency: false,
              roomBed: null,
              erHistory: appendHistory(
                p,
                p.erStatus,
                reasonNote || `Released bed ${releasedBedId} back to Available (patient status unchanged).`,
                stamp
              ),
            }
          : p
      )
    );

    return {
      ok: true,
      message: `Released ${releasedBedId} back to Available. ${patient.name}'s operational status remains "${patient.erStatus}".`,
    };
  };

  // Update triage & assessment details (operational coordination only)
  const updatePatientTriage = (patientId, { severity, symptoms, assessmentStatus, notes }) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };

    const stamp = formatStamp();
    const cleanedSymptoms = Array.isArray(symptoms)
      ? symptoms.map((s) => s.trim()).filter(Boolean)
      : patient.symptoms;

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              severity: severity || p.severity,
              symptoms: cleanedSymptoms,
              triage: {
                assessmentStatus: assessmentStatus || p.triage?.assessmentStatus || 'Completed',
                assessedAt: stamp,
                notes: notes !== undefined ? notes.trim() || null : p.triage?.notes || null,
              },
              erHistory: appendHistory(
                p,
                p.erStatus,
                `Triage updated (${severity || p.severity} · ${assessmentStatus || 'Completed'})${notes?.trim() ? `: ${notes.trim()}` : ''}`,
                stamp
              ),
            }
          : p
      )
    );

    return { ok: true, message: `Saved triage assessment for ${patient.name} at ${stamp}.` };
  };

  // Update operational ER case status with history tracking
  const updatePatientErStatus = (patientId, nextErStatus, note) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };
    if (!ER_STATUSES.includes(nextErStatus)) {
      return { ok: false, message: 'Invalid emergency room status.' };
    }

    if (nextErStatus === 'Discharged') {
      return dischargePatient(patientId, note);
    }

    const stamp = formatStamp();
    const shouldReleaseErBed =
      (nextErStatus === 'Transferred' || nextErStatus === 'Admitted to Inpatient Care') &&
      patient.assignedIsEmergency &&
      patient.assignedBedId;

    const releasedBedId = shouldReleaseErBed ? patient.assignedBedId : null;

    if (releasedBedId) {
      setErBeds((prev) =>
        prev.map((b) =>
          b.id === releasedBedId || b.patientId === patientId
            ? {
                ...b,
                status: 'Available',
                patientId: null,
                patientName: null,
                admissionRef: null,
                emergencyRef: null,
              }
            : b
        )
      );
    }

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;

        let nextOverallStatus = p.status;
        if (nextErStatus === 'Admitted to Inpatient Care') nextOverallStatus = 'Admitted';
        else if (nextErStatus === 'Transferred') nextOverallStatus = 'Discharged';
        else if (p.status !== 'Admitted') nextOverallStatus = 'Emergency';

        return {
          ...p,
          status: nextOverallStatus,
          erStatus: nextErStatus,
          dischargedAt: nextErStatus === 'Transferred' ? stamp : p.dischargedAt,
          admissionDateTime:
            nextErStatus === 'Admitted to Inpatient Care'
              ? p.admissionDateTime || stamp
              : p.admissionDateTime,
          assignedBedId: releasedBedId ? null : p.assignedBedId,
          assignedRoomNumber: releasedBedId ? null : p.assignedRoomNumber,
          assignedIsEmergency: releasedBedId ? false : p.assignedIsEmergency,
          roomBed: releasedBedId ? `${p.roomBed} (Released)` : p.roomBed,
          erHistory: appendHistory(
            p,
            nextErStatus,
            note?.trim() ||
              (releasedBedId
                ? `Status changed to ${nextErStatus}; ER bed ${releasedBedId} released.`
                : `Status updated to ${nextErStatus}.`),
            stamp
          ),
        };
      })
    );

    return {
      ok: true,
      message: releasedBedId
        ? `Updated ${patient.name} to "${nextErStatus}" and released ${releasedBedId}.`
        : `Updated ${patient.name} status to "${nextErStatus}".`,
    };
  };

  // Atomic transition from ER care to Inpatient Admission — preserves the exact same patient record
  const admitErPatientToInpatient = (patientId, { department, inpatientTarget, note }) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };

    let nextFound = null;
    if (inpatientTarget) {
      if (inpatientTarget.isEmergency) {
        return { ok: false, message: 'Please select an inpatient room bed for inpatient admission.' };
      }
      nextFound = findBed(inpatientTarget);
      if (!nextFound) return { ok: false, message: 'Selected inpatient bed was not found.' };
      if (nextFound.bed.status !== 'Available') {
        return {
          ok: false,
          message: `Inpatient bed ${nextFound.bed.id} is "${nextFound.bed.status}" and unavailable.`,
        };
      }
    }

    const oldBedId = patient.assignedBedId;
    const stamp = formatStamp();
    const admissionRef = `ADM-${patient.id.replace(/\D/g, '')}`;
    const newLabel = nextFound ? formatBedLabel(nextFound) : null;

    // Release any currently held ER bed
    if (oldBedId && patient.assignedIsEmergency) {
      setErBeds((prev) =>
        prev.map((b) =>
          b.id === oldBedId || b.patientId === patientId
            ? {
                ...b,
                status: 'Available',
                patientId: null,
                patientName: null,
                admissionRef: null,
                emergencyRef: null,
              }
            : b
        )
      );
    }

    // Occupy chosen inpatient bed (and release any prior inpatient bed if applicable)
    if (nextFound || (oldBedId && !patient.assignedIsEmergency)) {
      setRooms((prev) =>
        prev.map((r) => ({
          ...r,
          beds: r.beds.map((b) => {
            if (oldBedId && !patient.assignedIsEmergency && b.id === oldBedId && (!nextFound || b.id !== nextFound.bed.id)) {
              return {
                ...b,
                status: 'Available',
                patientId: null,
                patientName: null,
                admissionRef: null,
                emergencyRef: null,
              };
            }
            if (nextFound && r.roomNumber === nextFound.room.roomNumber && b.id === nextFound.bed.id) {
              return {
                ...b,
                status: 'Occupied',
                patientId: patient.id,
                patientName: patient.name,
                admissionRef,
                emergencyRef: patient.emergencyRef || null,
                maintenanceNote: null,
              };
            }
            return b;
          }),
        }))
      );
    }

    const historyNote =
      note?.trim() ||
      `Admitted to inpatient care (${department || patient.department || 'General Medicine'})${
        newLabel ? ` · Assigned ${newLabel}` : ' · Inpatient bed pending assignment'
      }${oldBedId ? ` · Released ${oldBedId}` : ''}.`;

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status: 'Admitted',
              erStatus: 'Admitted to Inpatient Care',
              department: department || p.department || 'General Medicine',
              admissionDateTime: p.admissionDateTime || stamp,
              assignedBedId: nextFound ? nextFound.bed.id : null,
              assignedRoomNumber: nextFound ? nextFound.room.roomNumber : null,
              assignedIsEmergency: false,
              roomBed: newLabel,
              erHistory: appendHistory(p, 'Admitted to Inpatient Care', historyNote, stamp),
            }
          : p
      )
    );

    return {
      ok: true,
      message: `${patient.name} (${patient.id}) admitted to inpatient care${
        newLabel ? ` in ${newLabel}` : ''
      }${oldBedId ? ` and ${oldBedId} released` : ''}.`,
    };
  };

  // Atomic helper: discharge patient, record discharge timestamp, release bed, preserve history
  const dischargePatient = (patientId, note) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return { ok: false, message: 'Patient record not found.' };

    const releasedBedId = patient.assignedBedId;
    const stamp = formatStamp();

    if (releasedBedId) {
      setRooms((prev) =>
        prev.map((r) => ({
          ...r,
          beds: r.beds.map((b) =>
            b.id === releasedBedId || b.patientId === patientId
              ? {
                  ...b,
                  status: 'Available',
                  patientId: null,
                  patientName: null,
                  admissionRef: null,
                  emergencyRef: null,
                }
              : b
          ),
        }))
      );

      setErBeds((prev) =>
        prev.map((b) =>
          b.id === releasedBedId || b.patientId === patientId
            ? {
                ...b,
                status: 'Available',
                patientId: null,
                patientName: null,
                admissionRef: null,
                emergencyRef: null,
              }
            : b
        )
      );
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status: 'Discharged',
              erStatus: 'Discharged',
              dischargedAt: stamp,
              assignedBedId: null,
              assignedRoomNumber: null,
              assignedIsEmergency: false,
              roomBed: p.roomBed ? `${p.roomBed} (Released)` : p.roomBed,
              erHistory: appendHistory(
                p,
                'Discharged',
                note?.trim() ||
                  (releasedBedId
                    ? `Discharged; released bed ${releasedBedId} and preserved record.`
                    : 'Discharged; record preserved in directory.'),
                stamp
              ),
            }
          : p
      )
    );

    return {
      ok: true,
      message: releasedBedId
        ? `Discharged ${patient.name} at ${stamp} and released ${releasedBedId} to Available.`
        : `Discharged ${patient.name} at ${stamp}. Record preserved in directory.`,
    };
  };

  // Bed Maintenance / Restoration
  const markBedMaintenance = (target, note) => {
    const found = findBed(target);
    if (!found) return { ok: false, message: 'Bed not found.' };
    if (found.bed.status !== 'Available') {
      return { ok: false, message: 'Only Available beds can be placed under maintenance.' };
    }

    const patch = {
      status: 'Under Maintenance',
      maintenanceNote: note || 'Routine sanitization and equipment check',
    };

    if (found.isEmergency) {
      setErBeds((prev) => prev.map((b) => (b.id === found.bed.id ? { ...b, ...patch } : b)));
    } else {
      setRooms((prev) =>
        prev.map((r) =>
          r.roomNumber === found.room.roomNumber
            ? {
                ...r,
                beds: r.beds.map((b) => (b.id === found.bed.id ? { ...b, ...patch } : b)),
              }
            : r
        )
      );
    }

    return { ok: true, message: `${found.bed.id} marked Under Maintenance.` };
  };

  const restoreBedAvailable = (target) => {
    const found = findBed(target);
    if (!found) return { ok: false, message: 'Bed not found.' };
    if (found.bed.status === 'Occupied') {
      return {
        ok: false,
        message: 'Occupied beds cannot be restored directly. Release or discharge the assigned patient first.',
      };
    }

    const patch = {
      status: 'Available',
      patientId: null,
      patientName: null,
      admissionRef: null,
      emergencyRef: null,
      maintenanceNote: null,
    };

    if (found.isEmergency) {
      setErBeds((prev) => prev.map((b) => (b.id === found.bed.id ? { ...b, ...patch } : b)));
    } else {
      setRooms((prev) =>
        prev.map((r) =>
          r.roomNumber === found.room.roomNumber
            ? {
                ...r,
                beds: r.beds.map((b) => (b.id === found.bed.id ? { ...b, ...patch } : b)),
              }
            : r
        )
      );
    }

    return { ok: true, message: `${found.bed.id} restored to Available.` };
  };

  // Manual fallback patient registration & verification
  const addManualPatient = (data) => {
    const nextNum = 1200 + patients.length;
    const stamp = formatStamp();
    const newPatient = {
      id: `PAT-${nextNum}`,
      name: data.name,
      age: data.age,
      gender: data.gender,
      contact: data.contact,
      bloodGroup: data.bloodGroup,
      allergies: data.allergies,
      emergencyType: data.emergencyType,
      symptoms: data.symptoms,
      incidentLocation: null,
      emergencyRef: data.emergencyRef,
      ambulanceId: data.ambulanceId,
      ambulanceNotes: data.ambulanceNotes,
      handoverDateTime: null,
      admissionDateTime: null,
      dischargedAt: null,
      status: 'Manual Registration',
      severity: 'Serious',
      erStatus: 'Waiting for Assessment',
      triage: {
        assessmentStatus: 'Pending',
        assessedAt: null,
        notes: null,
      },
      erHistory: [
        {
          status: 'Waiting for Assessment',
          timestamp: stamp,
          note: 'Created via manual registration.',
        },
      ],
      department: null,
      assignedBedId: null,
      assignedRoomNumber: null,
      assignedIsEmergency: false,
      roomBed: null,
      registrationSource: 'Manual Registration',
    };

    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  };

  const verifyManualPatient = (patientId) => {
    const stamp = formatStamp();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status: 'Admitted',
              admissionDateTime: p.admissionDateTime || stamp,
              department: p.department || 'Emergency Medicine',
            }
          : p
      )
    );
  };

  // Dynamically computed capacity & ER metrics shared across Overview, Rooms & Beds, and ER
  const capacity = useMemo(() => {
    const inpatientBeds = rooms.flatMap((r) => r.beds);
    const allBeds = [...inpatientBeds, ...erBeds];

    const total = allBeds.length;
    const available = allBeds.filter((b) => b.status === 'Available').length;
    const occupied = allBeds.filter((b) => b.status === 'Occupied').length;
    const reserved = allBeds.filter((b) => b.status === 'Reserved').length;
    const maintenance = allBeds.filter((b) => b.status === 'Under Maintenance').length;
    const occupancyPct = total > 0 ? Math.round((occupied / total) * 100) : 0;

    const erTotal = erBeds.length;
    const erAvailable = erBeds.filter((b) => b.status === 'Available').length;
    const erOccupied = erBeds.filter((b) => b.status === 'Occupied').length;
    const erReserved = erBeds.filter((b) => b.status === 'Reserved').length;
    const erMaintenance = erBeds.filter((b) => b.status === 'Under Maintenance').length;

    const activeErPatients = patients.filter(
      (p) =>
        p.status === 'Emergency' ||
        ['Waiting for Assessment', 'Under Assessment', 'Awaiting Treatment Bay', 'Under Treatment', 'Stabilized'].includes(
          p.erStatus
        )
    );
    const erWaitingAssessment = activeErPatients.filter(
      (p) => p.erStatus === 'Waiting for Assessment'
    ).length;
    const erUnderTreatment = activeErPatients.filter(
      (p) => p.erStatus === 'Under Treatment'
    ).length;
    const erCriticalCases = activeErPatients.filter((p) => p.severity === 'Critical').length;

    const categoryBreakdown = ROOM_CATEGORIES.map((c) => {
      const catBeds = rooms.filter((r) => r.category === c.key).flatMap((r) => r.beds);
      return {
        category: c.key,
        total: catBeds.length,
        occupied: catBeds.filter((b) => b.status === 'Occupied').length,
        available: catBeds.filter((b) => b.status === 'Available').length,
      };
    });

    return {
      total,
      available,
      occupied,
      reserved,
      maintenance,
      occupancyPct,
      inpatientTotal: inpatientBeds.length,
      erTotal,
      erAvailable,
      erOccupied,
      erReserved,
      erMaintenance,
      erWaitingAssessment,
      erUnderTreatment,
      erCriticalCases,
      categoryBreakdown,
    };
  }, [rooms, erBeds, patients]);

  // Record a payment against an existing invoice (validates amount > 0 and <= outstanding)
  const recordInvoicePayment = (invoiceId, { amount, method, reference, date, note }) => {
    const invoice = invoices.find((inv) => inv.id === invoiceId);
    if (!invoice) return { ok: false, message: 'Invoice record not found.' };

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return { ok: false, message: 'Payment amount must be greater than ₹0.' };
    }

    const totals = computeInvoiceTotals(invoice);
    if (totals.outstanding <= 0) {
      return { ok: false, message: `Invoice ${invoice.id} is already fully paid.` };
    }
    if (numericAmount > totals.outstanding) {
      return {
        ok: false,
        message: `Payment of ₹${numericAmount.toLocaleString('en-IN')} exceeds the outstanding balance of ₹${totals.outstanding.toLocaleString('en-IN')}.`,
      };
    }

    if (!PAYMENT_METHODS.includes(method)) {
      return { ok: false, message: 'Please select a valid payment method.' };
    }

    const paymentDate =
      date && String(date).trim()
        ? String(date).trim()
        : new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });

    const newPayment = {
      id: `PAY-${String(Date.now()).slice(-6)}`,
      amount: Math.round(numericAmount * 100) / 100,
      method,
      reference: reference && String(reference).trim() ? String(reference).trim() : 'Counter Entry',
      date: paymentDate,
      note: note && String(note).trim() ? String(note).trim() : null,
    };

    const nextOutstanding = Math.max(0, totals.outstanding - newPayment.amount);

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, payments: [...(inv.payments || []), newPayment] }
          : inv
      )
    );

    return {
      ok: true,
      message:
        nextOutstanding === 0
          ? `Recorded ₹${newPayment.amount.toLocaleString('en-IN')} (${method}). Invoice ${invoice.id} is now Paid.`
          : `Recorded ₹${newPayment.amount.toLocaleString('en-IN')} (${method}). Remaining balance: ₹${nextOutstanding.toLocaleString('en-IN')}.`,
    };
  };

  // Dynamically computed billing overview metrics from actual invoice & payment records
  const billingSummary = useMemo(() => {
    let totalBilled = 0;
    let totalCollected = 0;
    let totalOutstanding = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let partialCount = 0;

    for (const inv of invoices) {
      const t = computeInvoiceTotals(inv);
      totalBilled += t.totalAmount;
      totalCollected += t.amountPaid;
      totalOutstanding += t.outstanding;
      if (t.paymentStatus === 'Paid') paidCount += 1;
      else if (t.paymentStatus === 'Partial') partialCount += 1;
      else pendingCount += 1;
    }

    return {
      totalBilled,
      totalCollected,
      totalOutstanding,
      paidCount,
      pendingCount,
      partialCount,
      invoiceCount: invoices.length,
    };
  }, [invoices]);

  // Unified historical emergency request records derived from shared requests + patients + demo archive
  const requestHistory = useMemo(
    () => buildRequestHistory({ requests, patients, archivedRequests }),
    [requests, patients, archivedRequests]
  );

  const historySummary = useMemo(
    () => computeHistorySummary(requestHistory),
    [requestHistory]
  );

  // Update institutional hospital profile (preserves hospitalId, verification status, and auth role)
  const updateHospitalProfile = (patch) => {
    if (!patch || typeof patch !== 'object') {
      return { ok: false, message: 'No profile changes provided.' };
    }
    const stamp = formatStamp();
    setHospitalProfile((prev) => ({
      ...prev,
      ...patch,
      hospitalId: prev.hospitalId,
      verification: prev.verification,
      facilitiesAndSpecialties: patch.facilitiesAndSpecialties
        ? { ...prev.facilitiesAndSpecialties, ...patch.facilitiesAndSpecialties }
        : prev.facilitiesAndSpecialties,
      administrator: patch.administrator
        ? {
            ...prev.administrator,
            ...patch.administrator,
            role: prev.administrator.role,
          }
        : prev.administrator,
      updatedAt: stamp,
    }));
    return { ok: true, message: `Hospital profile saved locally (demo persistence) at ${stamp}.` };
  };

  const value = {
    patients,
    rooms,
    erBeds,
    invoices,
    requestHistory,
    hospitalProfile,
    capacity,
    billingSummary,
    historySummary,
    assignBedToPatient,
    changePatientBed,
    releasePatientBed,
    updatePatientTriage,
    updatePatientErStatus,
    admitErPatientToInpatient,
    dischargePatient,
    markBedMaintenance,
    restoreBedAvailable,
    addManualPatient,
    verifyManualPatient,
    recordInvoicePayment,
    updateHospitalProfile,
  };

  return (
    <HospitalDataContext.Provider value={value}>
      {children}
    </HospitalDataContext.Provider>
  );
}

export function useHospitalData() {
  const ctx = useContext(HospitalDataContext);
  if (!ctx) {
    throw new Error('useHospitalData must be used inside HospitalDataProvider');
  }
  return ctx;
}
