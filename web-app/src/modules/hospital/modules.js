// Hospital modules not built yet. Each becomes a real page in a later stage.
export const hospitalModules = [
  { path: 'requests', title: 'Incoming requests', icon: 'siren', description: 'Accept or decline new emergency requests.', planned: ['Live request queue', 'Accept / decline / reassign', 'Severity filters'] },
  { path: 'active', title: 'Active emergencies', icon: 'pulse', description: 'Monitor emergencies currently in progress.', planned: ['Status timeline', 'Assigned crew and bed'] },
  { path: 'ambulances', title: 'Ambulances', icon: 'ambulance', description: 'Assign and monitor ambulance units.', planned: ['Fleet table', 'Assignment workflow'] },
  { path: 'tracking', title: 'Live tracking', icon: 'map', description: 'See ambulances on the map in real time.', planned: ['Google Maps view', 'ETA to hospital'] },
  { path: 'patients', title: 'Patients & admissions', icon: 'user', description: 'Patient information and admission records.', planned: ['Patient records', 'Admission and discharge'] },
  { path: 'beds', title: 'Rooms & beds', icon: 'bed', description: 'Premium, Elite, Normal and General rooms with single and double beds.', planned: ['Bed grid by category', 'Occupancy per bed', 'Room pricing'] },
  { path: 'emergency-room', title: 'Emergency room', icon: 'hospital', description: 'Emergency-room capacity management.', planned: ['ER bed board', 'Capacity limits'] },
  { path: 'billing', title: 'Billing & payments', icon: 'receipt', description: 'Hospital bills and payment records.', planned: ['Invoices', 'Payment status'] },
  { path: 'history', title: 'Request history', icon: 'history', description: 'All past emergency requests.', planned: ['Search and filters', 'Export'] },
  { path: 'reports', title: 'Reports', icon: 'chart', description: 'Reports and analytics.', planned: ['Response times', 'Occupancy trends'] },
  { path: 'profile', title: 'Hospital profile', icon: 'building', description: 'Hospital information and location.', planned: ['Details and contacts', 'Map location'] },
];
