
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';

export type AmbulanceRequest = {
  id: string;
  patientName: string;
  patientAge: string;
  phone: string;
  location: string;
  emergencyType: string;
  ambulanceType: string;
  notes: string;
  priority: string;

  // Additional demo information
  userName?: string;
  hospitalName?: string;
  etaMinutes?: number;
  createdAt?: string;
};

type NewAmbulanceRequest = Omit<AmbulanceRequest, 'id'> & {
  id?: string;
};

type TripContextType = {
  incomingRequest: AmbulanceRequest | null;
  acceptedRequest: AmbulanceRequest | null;
  completedRequest: AmbulanceRequest | null;
  currentStage: number;

  createSOSRequest: (
    request: NewAmbulanceRequest
  ) => AmbulanceRequest;

  acceptRequest: (request?: AmbulanceRequest) => void;
  declineRequest: () => void;
  updateStage: (stage: number) => void;
  completeTrip: () => void;
  resetDemo: () => void;
};

const AmbulanceTripContext =
  createContext<TripContextType | undefined>(undefined);

export function AmbulanceTripProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [incomingRequest, setIncomingRequest] =
    useState<AmbulanceRequest | null>(null);

  const [acceptedRequest, setAcceptedRequest] =
    useState<AmbulanceRequest | null>(null);

  const [completedRequest, setCompletedRequest] =
    useState<AmbulanceRequest | null>(null);

  const [currentStage, setCurrentStage] = useState(0);

  // USER: Create an emergency SOS request
  const createSOSRequest = (
    request: NewAmbulanceRequest
  ) => {
    const newRequest: AmbulanceRequest = {
      ...request,
      id:
        request.id ??
        `MRQ-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      etaMinutes: 8,
    };

    setIncomingRequest(newRequest);
    setAcceptedRequest(null);
    setCompletedRequest(null);
    setCurrentStage(0);

    return newRequest;
  };

  // AMBULANCE: Accept incoming request
  const acceptRequest = (request?: AmbulanceRequest) => {
    const requestToAccept = request ?? incomingRequest;

    if (!requestToAccept) return;

    setAcceptedRequest(requestToAccept);
    setIncomingRequest(null);
    setCurrentStage(0);
  };

  // AMBULANCE: Decline incoming request
  const declineRequest = () => {
    setIncomingRequest(null);
  };

  // AMBULANCE: Update trip progress
  const updateStage = (stage: number) => {
    setCurrentStage(Math.max(0, Math.min(4, stage)));
  };

  // AMBULANCE: Complete the trip
  const completeTrip = () => {
    if (acceptedRequest) {
      setCompletedRequest(acceptedRequest);
    }

    setAcceptedRequest(null);
    setCurrentStage(0);
  };

  // Reset all demo data
  const resetDemo = () => {
    setIncomingRequest(null);
    setAcceptedRequest(null);
    setCompletedRequest(null);
    setCurrentStage(0);
  };

  return (
    <AmbulanceTripContext.Provider
      value={{
        incomingRequest,
        acceptedRequest,
        completedRequest,
        currentStage,
        createSOSRequest,
        acceptRequest,
        declineRequest,
        updateStage,
        completeTrip,
        resetDemo,
      }}
    >
      {children}
    </AmbulanceTripContext.Provider>
  );
}

export function useAmbulanceTrip() {
  const context = useContext(AmbulanceTripContext);

  if (!context) {
    throw new Error(
      'useAmbulanceTrip must be used inside AmbulanceTripProvider'
    );
  }

  return context;
}
