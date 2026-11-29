// Mock data for the Hospital Administration Dashboard.
// Replace with Firestore queries in a later stage; keep the same shapes.
export const currentHospitalUser = { name: 'Dr. Ananya Sen', role: 'Hospital Administrator' };

export const hospitalInfo = { name: 'City Care Multispeciality Hospital', city: 'Kolkata' };

export const hospitalStats = {
  incomingRequests: 3,
  activeEmergencies: 7,
  availableBeds: 42,
  totalBeds: 180,
  ambulancesAvailable: 5,
  ambulancesTotal: 12,
  erOccupied: 14,
  erCapacity: 20,
  admissionsToday: 23,
};

export const incomingRequests = [
  { id: 'ER-24081', patient: 'Rahul Verma', condition: 'Cardiac arrest', severity: 'Critical', distance: '3.2 km', eta: '8 min', received: '2 min ago' },
  { id: 'ER-24080', patient: 'Priya Nair', condition: 'Road accident – fracture', severity: 'Serious', distance: '5.8 km', eta: '14 min', received: '6 min ago' },
  { id: 'ER-24079', patient: 'Unknown (male, ~40)', condition: 'Breathing difficulty', severity: 'Serious', distance: '2.1 km', eta: '6 min', received: '9 min ago' },
];

export const ambulances = [
  { id: 'AMB-07', driver: 'Sunil Das', status: 'En route', case: 'ER-24081', eta: '8 min' },
  { id: 'AMB-03', driver: 'Mohit Roy', status: 'Transporting', case: 'ER-24076', eta: '4 min' },
  { id: 'AMB-11', driver: 'Farhan Ali', status: 'At scene', case: 'ER-24078', eta: '—' },
  { id: 'AMB-02', driver: 'Kiran Pal', status: 'Available', case: '—', eta: '—' },
  { id: 'AMB-09', driver: 'Deepak Shaw', status: 'Offline', case: '—', eta: '—' },
];

// Room categories: Premium, Elite, Normal, General
export const bedCapacity = [
  { category: 'Premium', occupied: 16, total: 20 },
  { category: 'Elite', occupied: 31, total: 40 },
  { category: 'Normal', occupied: 48, total: 60 },
  { category: 'General', occupied: 43, total: 60 },
];

export const recentAdmissions = [
  { id: 'ADM-1192', patient: 'Sita Ghosh', room: 'Elite · 204-A', time: '10:42' },
  { id: 'ADM-1191', patient: 'Arjun Mehta', room: 'General · G-17', time: '09:58' },
  { id: 'ADM-1190', patient: 'Neha Kapoor', room: 'Premium · 501', time: '09:15' },
];
