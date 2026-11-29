// Hospital Administration Dashboard navigation tree.
export const hospitalNav = [
  { title: 'Operations', items: [
    { to: '/hospital', label: 'Overview', icon: 'grid', end: true },
    { to: '/hospital/requests', label: 'Incoming requests', icon: 'siren', badge: 3 },
    { to: '/hospital/active', label: 'Active emergencies', icon: 'pulse' },
    { to: '/hospital/ambulances', label: 'Ambulances', icon: 'ambulance' },
    { to: '/hospital/tracking', label: 'Live tracking', icon: 'map' },
  ]},
  { title: 'Care', items: [
    { to: '/hospital/patients', label: 'Patients & admissions', icon: 'user' },
    { to: '/hospital/beds', label: 'Rooms & beds', icon: 'bed' },
    { to: '/hospital/emergency-room', label: 'Emergency room', icon: 'hospital' },
  ]},
  { title: 'Administration', items: [
    { to: '/hospital/billing', label: 'Billing & payments', icon: 'receipt' },
    { to: '/hospital/history', label: 'Request history', icon: 'history' },
    { to: '/hospital/reports', label: 'Reports', icon: 'chart' },
    { to: '/hospital/profile', label: 'Hospital profile', icon: 'building' },
  ]},
];
