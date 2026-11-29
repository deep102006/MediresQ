// Schematic demonstration map positions and routes for Module 04: Live Tracking.
// Coordinates use abstract SVG canvas units (0..1000 x 0..560), NOT real GPS latitude/longitude.
// Clearly labeled as DEMO SIMULATION data.

export const HOSPITAL_NODE = {
  name: 'City Care Multispeciality Hospital',
  shortName: 'City Care Hospital',
  x: 500,
  y: 280,
};

export const MAP_ZONES = [
  { id: 'z-sl', label: 'Salt Lake Sector V', x: 790, y: 115 },
  { id: 'z-emb', label: 'EM Bypass', x: 815, y: 395 },
  { id: 'z-bg', label: 'Ballygunge', x: 255, y: 365 },
  { id: 'z-pc', label: 'Park Circus', x: 355, y: 215 },
  { id: 'z-gh', label: 'Gariahat South', x: 225, y: 475 },
  { id: 'z-sd', label: 'Sealdah Station', x: 430, y: 110 },
  { id: 'z-nt', label: 'New Town', x: 865, y: 215 },
];

// Predefined schematic route waypoints per ambulance ID (from incident/sector toward Hospital Hub)
export const DEMO_ROUTES = {
  'AMB-03': {
    zone: 'Ballygunge Circular Road',
    incidentPoint: { x: 245, y: 375 },
    waypoints: [
      { x: 245, y: 375, label: 'Ballygunge Circular Rd' },
      { x: 315, y: 350, label: 'Gariahat Crossing' },
      { x: 385, y: 325, label: 'Park Circus Connector' },
      { x: 445, y: 300, label: 'Hospital Approach Rd' },
      { x: 492, y: 284, label: 'Emergency Gate A' },
    ],
    baseEtaMin: 11,
  },
  'AMB-07': {
    zone: 'Salt Lake Sector V',
    incidentPoint: { x: 785, y: 125 },
    waypoints: [
      { x: 785, y: 125, label: 'Sector V Ring Crossing' },
      { x: 710, y: 165, label: 'Chingrighata Flyover' },
      { x: 635, y: 210, label: 'Science City Stretch' },
      { x: 565, y: 248, label: 'Bypass Entry Ramp' },
      { x: 508, y: 276, label: 'Emergency Gate A' },
    ],
    baseEtaMin: 8,
  },
  'AMB-11': {
    zone: 'EM Bypass · Ruby Flyover',
    incidentPoint: { x: 805, y: 405 },
    waypoints: [
      { x: 805, y: 405, label: 'Ruby Hospital Flyover' },
      { x: 725, y: 375, label: 'Kasba Connector' },
      { x: 640, y: 342, label: 'Bypass Mid-Corridor' },
      { x: 565, y: 310, label: 'Hospital South Approach' },
      { x: 508, y: 286, label: 'Emergency Gate B' },
    ],
    baseEtaMin: 14,
  },
  'AMB-05': {
    zone: 'Sealdah Station South Gate',
    incidentPoint: { x: 430, y: 118 },
    waypoints: [
      { x: 430, y: 118, label: 'Sealdah South Gate' },
      { x: 452, y: 165, label: 'AJC Bose Flyover' },
      { x: 474, y: 215, label: 'Moulali Crossing' },
      { x: 494, y: 266, label: 'Emergency Gate A' },
    ],
    baseEtaMin: 6,
  },
  'AMB-02': {
    zone: 'Park Circus 7-Point',
    incidentPoint: { x: 355, y: 218 },
    waypoints: [
      { x: 355, y: 218, label: 'Park Circus 7-Point' },
      { x: 418, y: 246, label: 'Congress Exhibition Rd' },
      { x: 488, y: 274, label: 'Emergency Gate A (Arrived)' },
    ],
    baseEtaMin: 4,
  },
  'AMB-12': {
    zone: 'Gariahat Road South',
    incidentPoint: { x: 235, y: 470 },
    waypoints: [
      { x: 235, y: 470, label: 'Gariahat Road South' },
      { x: 325, y: 405, label: 'Ballygunge Phari' },
      { x: 415, y: 340, label: 'Hospital West Corridor' },
      { x: 490, y: 288, label: 'Emergency Gate B (Arrived)' },
    ],
    baseEtaMin: 5,
  },
  'AMB-09': {
    zone: 'Hospital Workshop Bay',
    incidentPoint: null,
    waypoints: [{ x: 545, y: 322, label: 'Hospital Maintenance Workshop' }],
    baseEtaMin: null,
  },
};

// Parked bay positions near Hospital Hub for stationary Available / Maintenance / Offline units
export const PARKED_SLOTS = [
  { x: 468, y: 316, label: 'Hospital Bay 1' },
  { x: 534, y: 316, label: 'Hospital Bay 2' },
  { x: 468, y: 244, label: 'Hospital Bay 3' },
  { x: 534, y: 244, label: 'Hospital Bay 4' },
  { x: 556, y: 280, label: 'Service Workshop' },
];
