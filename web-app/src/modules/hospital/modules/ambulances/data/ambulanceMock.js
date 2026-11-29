// Demonstration mock data for Module 03: Ambulances (Vehicle & Driver Management).
// Consistent with Hospital Overview, Incoming Requests, and Active Emergencies records.
// Clearly treated as mock data; no live GPS telemetry is claimed.

export const VEHICLE_TYPES = [
  { value: 'BLS', label: 'BLS — Basic Life Support' },
  { value: 'ALS', label: 'ALS — Advanced Life Support' },
  { value: 'ICU Mobile', label: 'ICU Mobile' },
];

export const VEHICLE_STATUSES = [
  'Available',
  'On duty',
  'En route',
  'At scene',
  'Transporting',
  'Maintenance',
  'Offline',
];

export const DRIVER_AVAILABILITIES = [
  'Available',
  'On duty',
  'Off duty',
  'On leave',
  'Inactive',
];

export const initialDrivers = [
  {
    id: 'EMP-101',
    fullName: 'Sunil Das',
    phone: '+91 98301 55101',
    email: 'sunil.das@citycare-demo.org',
    address: 'Salt Lake Block BD, Kolkata',
    licenceNumber: 'WB02-20170044192',
    licenceIssueDate: '2017-05-14',
    licenceExpiryDate: '2029-05-13',
    joiningDate: '2021-03-10',
    employmentStatus: 'Active',
    availability: 'On duty',
    assignmentHistory: [
      { id: 'HIST-01', ambulanceId: 'AMB-07', startDate: '2024-01-12', endDate: null, note: 'Primary ALS unit driver' },
    ],
  },
  {
    id: 'EMP-102',
    fullName: 'Mohit Roy',
    phone: '+91 98301 55102',
    email: 'mohit.roy@citycare-demo.org',
    address: 'Ballygunge Place, Kolkata',
    licenceNumber: 'WB02-20160081204',
    licenceIssueDate: '2016-08-20',
    licenceExpiryDate: '2028-08-19',
    joiningDate: '2020-07-01',
    employmentStatus: 'Active',
    availability: 'On duty',
    assignmentHistory: [
      { id: 'HIST-02', ambulanceId: 'AMB-03', startDate: '2023-06-01', endDate: null, note: 'Primary Cardiac / Neuro ALS unit' },
    ],
  },
  {
    id: 'EMP-103',
    fullName: 'Farhan Ali',
    phone: '+91 98301 55103',
    email: 'farhan.ali@citycare-demo.org',
    address: 'Park Circus, Kolkata',
    licenceNumber: 'WB02-20180033910',
    licenceIssueDate: '2018-02-11',
    licenceExpiryDate: '2026-12-20',
    joiningDate: '2022-01-15',
    employmentStatus: 'Active',
    availability: 'On duty',
    assignmentHistory: [
      { id: 'HIST-03', ambulanceId: 'AMB-11', startDate: '2024-04-04', endDate: null, note: 'Primary ALS trauma response unit' },
    ],
  },
  {
    id: 'EMP-104',
    fullName: 'Kiran Pal',
    phone: '+91 98301 55104',
    email: 'kiran.pal@citycare-demo.org',
    address: 'Behala Chowrasta, Kolkata',
    licenceNumber: 'WB02-20190019844',
    licenceIssueDate: '2019-10-05',
    licenceExpiryDate: '2030-10-04',
    joiningDate: '2022-09-18',
    employmentStatus: 'Active',
    availability: 'On duty',
    assignmentHistory: [
      { id: 'HIST-04', ambulanceId: 'AMB-02', startDate: '2023-11-20', endDate: null, note: 'Primary ALS unit' },
    ],
  },
  {
    id: 'EMP-105',
    fullName: 'Ramesh Mondal',
    phone: '+91 98301 55105',
    email: 'ramesh.mondal@citycare-demo.org',
    address: 'Dum Dum Cantonment, Kolkata',
    licenceNumber: 'WB04-20180077231',
    licenceIssueDate: '2018-06-18',
    licenceExpiryDate: '2028-06-17',
    joiningDate: '2021-11-02',
    employmentStatus: 'Active',
    availability: 'Available',
    assignmentHistory: [
      { id: 'HIST-05', ambulanceId: 'AMB-05', startDate: '2024-02-01', endDate: null, note: 'Primary BLS unit' },
    ],
  },
  {
    id: 'EMP-106',
    fullName: 'Sourav Ghosh',
    phone: '+91 98301 55106',
    email: 'sourav.ghosh@citycare-demo.org',
    address: 'Gariahat Road, Kolkata',
    licenceNumber: 'WB02-20150061108',
    licenceIssueDate: '2015-09-12',
    licenceExpiryDate: '2027-09-11',
    joiningDate: '2019-04-22',
    employmentStatus: 'Active',
    availability: 'On duty',
    assignmentHistory: [
      { id: 'HIST-06', ambulanceId: 'AMB-12', startDate: '2023-01-10', endDate: null, note: 'Primary ICU Mobile unit' },
    ],
  },
  {
    id: 'EMP-107',
    fullName: 'Deepak Shaw',
    phone: '+91 98301 55107',
    email: 'deepak.shaw@citycare-demo.org',
    address: 'Jadavpur Central Road, Kolkata',
    licenceNumber: 'WB06-20160090415',
    licenceIssueDate: '2016-01-10',
    licenceExpiryDate: '2026-10-15',
    joiningDate: '2020-02-14',
    employmentStatus: 'Active',
    availability: 'Off duty',
    assignmentHistory: [
      { id: 'HIST-07', ambulanceId: 'AMB-09', startDate: '2022-05-01', endDate: '2026-11-18', note: 'Vehicle moved to scheduled maintenance' },
    ],
  },
  {
    id: 'EMP-108',
    fullName: 'Arindam Bose',
    phone: '+91 98301 55108',
    email: 'arindam.bose@citycare-demo.org',
    address: 'New Town Action Area II, Kolkata',
    licenceNumber: 'WB02-20200051280',
    licenceIssueDate: '2020-03-04',
    licenceExpiryDate: '2031-03-03',
    joiningDate: '2023-08-05',
    employmentStatus: 'Active',
    availability: 'Available',
    assignmentHistory: [],
  },
  {
    id: 'EMP-109',
    fullName: 'Subhajit Kar',
    phone: '+91 98301 55109',
    email: 'subhajit.kar@citycare-demo.org',
    address: 'Howrah Maidan, Howrah',
    licenceNumber: 'WB12-20170040998',
    licenceIssueDate: '2017-11-22',
    licenceExpiryDate: '2027-11-21',
    joiningDate: '2021-06-11',
    employmentStatus: 'Active',
    availability: 'On leave',
    assignmentHistory: [
      { id: 'HIST-08', ambulanceId: 'AMB-05', startDate: '2023-02-01', endDate: '2024-01-31', note: 'Completed annual rotation' },
    ],
  },
];

export const initialVehicles = [
  {
    id: 'AMB-07',
    registrationNumber: 'WB-02-AK-7707',
    vehicleType: 'ALS',
    manufacturer: 'Force Motors',
    model: 'Traveller 3350 Super ALS',
    equipment: 'Defibrillator, Multipara Monitor, Oxygen Manifold, Suction Unit, Spine Board',
    assignedDriverId: 'EMP-101',
    status: 'En route',
    purchaseDate: '2022-04-18',
    lastServiceDate: '2026-09-12',
    nextServiceDue: '2026-12-12',
    maintenanceHistory: [
      { id: 'M-101', date: '2026-09-12', type: 'Routine Service', description: 'Engine oil, brake pads, oxygen regulator check' },
      { id: 'M-102', date: '2026-06-05', type: 'Safety Audit', description: 'Siren, inverter battery, and stretcher lock inspection' },
    ],
  },
  {
    id: 'AMB-03',
    registrationNumber: 'WB-02-AK-4403',
    vehicleType: 'ALS',
    manufacturer: 'Force Motors',
    model: 'Traveller Cardiac ALS',
    equipment: '12-Lead ECG, Biphasic Defibrillator, Infusion Pump, Oxygen Cylinder Bank',
    assignedDriverId: 'EMP-102',
    status: 'Transporting',
    purchaseDate: '2021-11-05',
    lastServiceDate: '2026-08-25',
    nextServiceDue: '2026-11-25',
    maintenanceHistory: [
      { id: 'M-103', date: '2026-08-25', type: 'Routine Service', description: 'AC compressor service and electrical harness check' },
    ],
  },
  {
    id: 'AMB-11',
    registrationNumber: 'WB-02-AL-1190',
    vehicleType: 'ALS',
    manufacturer: 'Tata Motors',
    model: 'Winger Ambulance ALS',
    equipment: 'Trauma Kit, Splints, Oxygen Support, Suction Pump, Scoop Stretcher',
    assignedDriverId: 'EMP-103',
    status: 'At scene',
    purchaseDate: '2023-02-14',
    lastServiceDate: '2026-10-02',
    nextServiceDue: '2027-01-02',
    maintenanceHistory: [
      { id: 'M-104', date: '2026-10-02', type: 'Routine Service', description: 'Full 10,000 km inspection and tyre rotation' },
    ],
  },
  {
    id: 'AMB-02',
    registrationNumber: 'WB-02-AJ-2202',
    vehicleType: 'ALS',
    manufacturer: 'Force Motors',
    model: 'Traveller 3350 ALS',
    equipment: 'Cardiac Monitor, Oxygen Bank, Suction Unit, Airway Management Kit',
    assignedDriverId: 'EMP-104',
    status: 'Available',
    purchaseDate: '2022-08-22',
    lastServiceDate: '2026-10-18',
    nextServiceDue: '2027-01-18',
    maintenanceHistory: [
      { id: 'M-105', date: '2026-10-18', type: 'Routine Service', description: 'Oil change, suspension check, stretcher calibration' },
    ],
  },
  {
    id: 'AMB-05',
    registrationNumber: 'WB-04-BK-5505',
    vehicleType: 'BLS',
    manufacturer: 'Maruti Suzuki',
    model: 'Eeco Care BLS',
    equipment: 'Portable Oxygen, First Aid Trauma Bag, Pulse Oximeter, Folding Stretcher',
    assignedDriverId: 'EMP-105',
    status: 'Available',
    purchaseDate: '2023-06-30',
    lastServiceDate: '2026-09-28',
    nextServiceDue: '2026-12-28',
    maintenanceHistory: [
      { id: 'M-106', date: '2026-09-28', type: 'Routine Service', description: 'Brake inspection and cabin sanitization' },
    ],
  },
  {
    id: 'AMB-12',
    registrationNumber: 'WB-02-AM-9012',
    vehicleType: 'ICU Mobile',
    manufacturer: 'Force Motors',
    model: 'Traveller 4020 ICU Mobile',
    equipment: 'Transport Ventilator, Defibrillator, Syringe Pumps, Dual O2 Manifold, Multipara ICU Monitor',
    assignedDriverId: 'EMP-106',
    status: 'On duty',
    purchaseDate: '2024-01-15',
    lastServiceDate: '2026-10-20',
    nextServiceDue: '2027-01-20',
    maintenanceHistory: [
      { id: 'M-107', date: '2026-10-20', type: 'Equipment Calibration', description: 'Ventilator and backup inverter load test passed' },
    ],
  },
  {
    id: 'AMB-09',
    registrationNumber: 'WB-06-CD-0909',
    vehicleType: 'BLS',
    manufacturer: 'Tata Motors',
    model: 'Winger BLS',
    equipment: 'Oxygen Cylinder, First Aid Kit, Stretcher Trolley',
    assignedDriverId: null,
    status: 'Maintenance',
    purchaseDate: '2020-09-10',
    lastServiceDate: '2026-11-18',
    nextServiceDue: '2026-12-05',
    maintenanceHistory: [
      { id: 'M-108', date: '2026-11-18', type: 'Repair / Maintenance', description: 'Alternator replacement and rear AC overhaul in workshop' },
    ],
  },
];

/**
 * Date helper to evaluate licence expiry or service due status.
 * Uses current system date (or demo date).
 */
export function getDateAlert(dateStr, warnDays = 30) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { level: 'expired', label: 'Overdue / Expired', days: diffDays };
  if (diffDays <= warnDays) return { level: 'soon', label: `Due in ${diffDays}d`, days: diffDays };
  return null;
}

export function isLicenceExpired(expiryDateStr) {
  const alert = getDateAlert(expiryDateStr, 0);
  return Boolean(alert && alert.level === 'expired');
}
