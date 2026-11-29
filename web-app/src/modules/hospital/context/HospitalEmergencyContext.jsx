import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  initialIncomingRequests,
  initialErBays,
  erSummaryBase,
} from '../data/requestsMock.js';

const STORAGE_KEY = 'mediresq-hospital-emergencies-v1';

const HospitalEmergencyContext = createContext(null);

function formatCurrentTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.requests) && Array.isArray(parsed.erBays)) {
        return {
          requests: parsed.requests,
          erBays: parsed.erBays,
          occupiedCount:
            typeof parsed.occupiedCount === 'number'
              ? parsed.occupiedCount
              : erSummaryBase.occupiedBays,
        };
      }
    }
  } catch {
    // Fallback to initial demonstration dataset if storage is unavailable
  }

  return {
    requests: initialIncomingRequests,
    erBays: initialErBays,
    occupiedCount: erSummaryBase.occupiedBays,
  };
}

export function HospitalEmergencyProvider({ children }) {
  const initial = useMemo(() => loadInitialState(), []);
  const [requests, setRequests] = useState(initial.requests);
  const [erBays, setErBays] = useState(initial.erBays);
  const [occupiedCount, setOccupiedCount] = useState(initial.occupiedCount);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ requests, erBays, occupiedCount })
      );
    } catch {
      // Ignore storage quota/access errors
    }
  }, [requests, erBays, occupiedCount]);

  const erSummary = useMemo(
    () => ({
      ...erSummaryBase,
      occupiedBays: occupiedCount,
    }),
    [occupiedCount]
  );

  // Module 01 actions
  const markErChecked = (requestId) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, erChecked: true } : r))
    );
  };

  const acceptRequest = (requestId, bay) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'Pending') return null;

    const nowTime = formatCurrentTime();
    const bayInfo = bay
      ? { id: bay.id, type: bay.type, reservedAt: 'Just now' }
      : { id: 'ER-Intake', type: 'Emergency Intake Bay', reservedAt: 'Just now' };

    const notificationMsg = `Confirmation sent to ${target.incomingAmbulance?.id} (${target.incomingAmbulance?.driver}): Proceed to Emergency Gate · ${bayInfo.id} reserved.`;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Accepted',
              erChecked: true,
              reservedErBay: bayInfo,
              ambulanceNotification: notificationMsg,
              acceptedAt: nowTime,
              emergencyStage: 'En route',
              arrivedAt: null,
              handoverAt: null,
              preparation: {
                status: 'Preparing',
                erTeamNotified: true,
                requiredEquipment: bay?.equipment || null,
              },
            }
          : r
      )
    );

    if (bay) {
      setErBays((prev) =>
        prev.map((b) =>
          b.id === bay.id
            ? { ...b, status: 'Busy', equipment: `Reserved (${requestId})` }
            : b
        )
      );
      setOccupiedCount((c) => Math.min(erSummaryBase.totalBays, c + 1));
    }

    return {
      bayInfo,
      ambulanceId: target.incomingAmbulance?.id,
    };
  };

  const declineRequest = (requestId, reason) => {
    const target = requests.find((r) => r.id === requestId);
    if (!target || target.status !== 'Pending') return null;

    const redirectMsg = `Redirect notification sent to ${target.incomingAmbulance?.id} (${target.incomingAmbulance?.driver}) to forward patient to the next nearest hospital.`;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Rejected',
              rejectionReason: reason,
              ambulanceNotification: redirectMsg,
            }
          : r
      )
    );

    return redirectMsg;
  };

  // Module 02 actions (Active Emergencies lifecycle)
  const markArrived = (requestId) => {
    const nowTime = formatCurrentTime();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.status === 'Accepted' && r.emergencyStage === 'En route'
          ? {
              ...r,
              emergencyStage: 'Arrived',
              arrivedAt: nowTime,
              eta: 'Arrived',
            }
          : r
      )
    );
    return nowTime;
  };

  const startHandover = (requestId) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.status === 'Accepted' && r.emergencyStage === 'Arrived'
          ? {
              ...r,
              emergencyStage: 'Handover pending',
            }
          : r
      )
    );
  };

  const completeHandover = (requestId) => {
    const nowTime = formatCurrentTime();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId &&
        r.status === 'Accepted' &&
        r.emergencyStage === 'Handover pending'
          ? {
              ...r,
              emergencyStage: 'Received',
              handoverAt: nowTime,
            }
          : r
      )
    );
    return nowTime;
  };

  const updatePreparation = (requestId, updates) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.status === 'Accepted'
          ? {
              ...r,
              preparation: {
                status: r.preparation?.status || 'Not started',
                erTeamNotified: r.preparation?.erTeamNotified ?? false,
                requiredEquipment: r.preparation?.requiredEquipment || null,
                ...updates,
              },
            }
          : r
      )
    );
  };

  const value = {
    requests,
    erBays,
    erSummary,
    markErChecked,
    acceptRequest,
    declineRequest,
    markArrived,
    startHandover,
    completeHandover,
    updatePreparation,
  };

  return (
    <HospitalEmergencyContext.Provider value={value}>
      {children}
    </HospitalEmergencyContext.Provider>
  );
}

export function useHospitalEmergencies() {
  const ctx = useContext(HospitalEmergencyContext);
  if (!ctx) {
    throw new Error('useHospitalEmergencies must be used inside HospitalEmergencyProvider');
  }
  return ctx;
}
