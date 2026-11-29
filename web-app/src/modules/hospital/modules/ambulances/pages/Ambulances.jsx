import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../../../../../components/layout/PageHeader.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { useHospitalEmergencies } from '../../../context/HospitalEmergencyContext.jsx';
import { initialVehicles, initialDrivers } from '../data/ambulanceMock.js';
import VehicleManagement from '../components/VehicleManagement.jsx';
import DriverManagement from '../components/DriverManagement.jsx';
import AmbulanceDetails from '../components/AmbulanceDetails.jsx';
import DriverDetails from '../components/DriverDetails.jsx';
import VehicleFormModal from '../components/VehicleFormModal.jsx';
import DriverFormModal from '../components/DriverFormModal.jsx';
import './Ambulances.css';

const STORAGE_KEY = 'mediresq-ambulances-module-v1';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialModuleData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.vehicles) && Array.isArray(parsed.drivers)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return { vehicles: initialVehicles, drivers: initialDrivers };
}

export default function Ambulances() {
  const initial = useMemo(() => loadInitialModuleData(), []);
  const { requests } = useHospitalEmergencies();

  const [activeTab, setActiveTab] = useState('vehicles'); // 'vehicles' | 'drivers'
  const [vehicles, setVehicles] = useState(initial.vehicles);
  const [drivers, setDrivers] = useState(initial.drivers);
  const [feedback, setFeedback] = useState(null);

  // Vehicle Management filter state (preserved across tab switches)
  const [vehSearch, setVehSearch] = useState('');
  const [vehTypeFilter, setVehTypeFilter] = useState('All');
  const [vehStatusFilter, setVehStatusFilter] = useState('All');

  // Driver Management filter state (preserved across tab switches)
  const [drvSearch, setDrvSearch] = useState('');
  const [drvAvailFilter, setDrvAvailFilter] = useState('All');

  // Drawers & Modals
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [vehicleModal, setVehicleModal] = useState(null); // { mode: 'add' | 'edit', vehicle? }
  const [driverModal, setDriverModal] = useState(null); // { mode: 'add' | 'edit', driver? }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ vehicles, drivers }));
    } catch {
      // Ignore storage errors
    }
  }, [vehicles, drivers]);

  // Read-only integration with Active Emergencies (Modules 01 & 02 remain untouched)
  const activeEmergencyByVehicleId = useMemo(() => {
    const map = {};
    for (const r of requests) {
      if (
        r.status === 'Accepted' &&
        r.emergencyStage &&
        r.emergencyStage !== 'Received' &&
        r.incomingAmbulance?.id
      ) {
        map[r.incomingAmbulance.id] = r;
      }
    }
    return map;
  }, [requests]);

  // Enrich vehicles with effective operational status synced with active emergencies
  const enrichedVehicles = useMemo(() => {
    return vehicles.map((v) => {
      const activeCase = activeEmergencyByVehicleId[v.id];
      const effectiveStatus = activeCase
        ? activeCase.emergencyStage === 'En route'
          ? 'Transporting'
          : 'On duty'
        : v.status;
      return { ...v, effectiveStatus };
    });
  }, [vehicles, activeEmergencyByVehicleId]);

  const driversById = useMemo(() => {
    const map = {};
    for (const d of drivers) map[d.id] = d;
    return map;
  }, [drivers]);

  const vehicleByDriverId = useMemo(() => {
    const map = {};
    for (const v of enrichedVehicles) {
      if (v.assignedDriverId) map[v.assignedDriverId] = v;
    }
    return map;
  }, [enrichedVehicles]);

  const selectedVehicle = useMemo(
    () => enrichedVehicles.find((v) => v.id === selectedVehicleId) || null,
    [enrichedVehicles, selectedVehicleId]
  );

  const selectedDriver = useMemo(
    () => drivers.find((d) => d.id === selectedDriverId) || null,
    [drivers, selectedDriverId]
  );

  // Helper to record driver assignment history without overwriting historical records
  const syncDriverAssignmentHistory = (prevDriverId, nextDriverId, ambulanceId, note) => {
    if (prevDriverId === nextDriverId) return;
    const today = todayIso();

    setDrivers((prev) =>
      prev.map((d) => {
        if (d.id === prevDriverId) {
          const updatedHistory = (d.assignmentHistory || []).map((h) =>
            h.ambulanceId === ambulanceId && !h.endDate ? { ...h, endDate: today } : h
          );
          return {
            ...d,
            availability: d.availability === 'On duty' ? 'Available' : d.availability,
            assignmentHistory: updatedHistory,
          };
        }
        if (d.id === nextDriverId) {
          const newEntry = {
            id: `HIST-${Date.now()}`,
            ambulanceId,
            startDate: today,
            endDate: null,
            note: note || `Assigned to ${ambulanceId}`,
          };
          return {
            ...d,
            availability: 'On duty',
            assignmentHistory: [newEntry, ...(d.assignmentHistory || [])],
          };
        }
        return d;
      })
    );
  };

  // Vehicle CRUD & Actions
  const handleSaveVehicle = (data) => {
    if (vehicleModal?.mode === 'edit') {
      const prev = vehicles.find((v) => v.id === data.id);
      setVehicles((list) => list.map((v) => (v.id === data.id ? { ...v, ...data } : v)));
      if (prev) {
        syncDriverAssignmentHistory(
          prev.assignedDriverId,
          data.assignedDriverId,
          data.id,
          'Updated primary vehicle assignment'
        );
      }
      setFeedback({ tone: 'success', message: `Vehicle ${data.id} updated successfully.` });
    } else {
      const newVehicle = {
        ...data,
        maintenanceHistory: data.lastServiceDate
          ? [
              {
                id: `M-${Date.now()}`,
                date: data.lastServiceDate,
                type: 'Initial Record',
                description: 'Initial service date recorded at onboarding.',
              },
            ]
          : [],
      };
      setVehicles((list) => [newVehicle, ...list]);
      if (data.assignedDriverId) {
        syncDriverAssignmentHistory(
          null,
          data.assignedDriverId,
          data.id,
          'Assigned to newly added vehicle'
        );
      }
      setFeedback({ tone: 'success', message: `Ambulance ${data.id} added to Vehicle Directory.` });
    }
    setVehicleModal(null);
  };

  const handleChangeVehicleStatus = (vehicleId, nextStatus) => {
    if (activeEmergencyByVehicleId[vehicleId]) {
      setFeedback({
        tone: 'error',
        message: `Cannot change status of ${vehicleId} while it is linked to an active emergency transport.`,
      });
      return;
    }

    setVehicles((list) =>
      list.map((v) => (v.id === vehicleId ? { ...v, status: nextStatus } : v))
    );
    setFeedback({
      tone: 'success',
      message: `Vehicle ${vehicleId} status updated to "${nextStatus}".`,
    });
  };

  const handleMarkMaintenance = (vehicleId, { description, nextServiceDue }) => {
    if (activeEmergencyByVehicleId[vehicleId]) {
      setFeedback({
        tone: 'error',
        message: `Cannot move ${vehicleId} to Maintenance during an active emergency.`,
      });
      return;
    }

    const target = vehicles.find((v) => v.id === vehicleId);
    const today = todayIso();

    setVehicles((list) =>
      list.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              status: 'Maintenance',
              assignedDriverId: null,
              lastServiceDate: today,
              nextServiceDue: nextServiceDue || v.nextServiceDue,
              maintenanceHistory: [
                {
                  id: `M-${Date.now()}`,
                  date: today,
                  type: 'Maintenance',
                  description,
                },
                ...(v.maintenanceHistory || []),
              ],
            }
          : v
      )
    );

    if (target?.assignedDriverId) {
      syncDriverAssignmentHistory(
        target.assignedDriverId,
        null,
        vehicleId,
        'Unassigned due to vehicle maintenance'
      );
    }

    setFeedback({
      tone: 'warning',
      message: `Vehicle ${vehicleId} marked for Maintenance and removed from active duty.`,
    });
  };

  // Driver CRUD & Actions
  const handleSaveDriver = (data) => {
    if (driverModal?.mode === 'edit') {
      setDrivers((list) => list.map((d) => (d.id === data.id ? { ...d, ...data } : d)));
      // Unassign if driver became Inactive / Off duty / On leave
      if (['Inactive', 'Off duty', 'On leave'].includes(data.availability)) {
        const assignedVeh = vehicleByDriverId[data.id];
        if (assignedVeh && !activeEmergencyByVehicleId[assignedVeh.id]) {
          setVehicles((list) =>
            list.map((v) =>
              v.id === assignedVeh.id ? { ...v, assignedDriverId: null } : v
            )
          );
          syncDriverAssignmentHistory(data.id, null, assignedVeh.id, 'Driver status updated');
        }
      }
      setFeedback({ tone: 'success', message: `Driver ${data.fullName} updated.` });
    } else {
      const newDriver = { ...data, assignmentHistory: [] };
      setDrivers((list) => [newDriver, ...list]);
      setFeedback({ tone: 'success', message: `Driver ${data.fullName} added to Driver Directory.` });
    }
    setDriverModal(null);
  };

  const handleUpdateDriverAvailability = (driverId, nextAvailability) => {
    const assignedVeh = vehicleByDriverId[driverId];
    if (assignedVeh && activeEmergencyByVehicleId[assignedVeh.id]) {
      setFeedback({
        tone: 'error',
        message: 'Cannot change driver availability while operating an active emergency transport.',
      });
      return;
    }

    setDrivers((list) =>
      list.map((d) => (d.id === driverId ? { ...d, availability: nextAvailability } : d))
    );

    if (
      ['Off duty', 'On leave', 'Inactive'].includes(nextAvailability) &&
      assignedVeh
    ) {
      setVehicles((list) =>
        list.map((v) => (v.id === assignedVeh.id ? { ...v, assignedDriverId: null } : v))
      );
      syncDriverAssignmentHistory(
        driverId,
        null,
        assignedVeh.id,
        `Driver marked ${nextAvailability}`
      );
    }

    setFeedback({
      tone: 'success',
      message: `Driver availability updated to "${nextAvailability}".`,
    });
  };

  const handleDeactivateDriver = (driverId) => {
    const assignedVeh = vehicleByDriverId[driverId];
    if (assignedVeh && activeEmergencyByVehicleId[assignedVeh.id]) {
      setFeedback({
        tone: 'error',
        message: 'Cannot deactivate driver during an active emergency transport.',
      });
      return;
    }

    if (assignedVeh) {
      setVehicles((list) =>
        list.map((v) => (v.id === assignedVeh.id ? { ...v, assignedDriverId: null } : v))
      );
      syncDriverAssignmentHistory(driverId, null, assignedVeh.id, 'Driver deactivated');
    }

    setDrivers((list) =>
      list.map((d) =>
        d.id === driverId
          ? { ...d, employmentStatus: 'Inactive', availability: 'Inactive' }
          : d
      )
    );

    setFeedback({
      tone: 'warning',
      message: 'Driver deactivated. Historical assignment records have been preserved.',
    });
  };

  return (
    <div className="amb-module">
      <PageHeader
        eyebrow="Vehicle Operations"
        title="Ambulances"
        subtitle="Manage hospital vehicles, availability, operational readiness and ambulance drivers."
        actions={
          activeTab === 'vehicles' ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setVehicleModal({ mode: 'add' })}
            >
              <Icon name="plus" size={16} />
              <span>Add Ambulance</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setDriverModal({ mode: 'add' })}
            >
              <Icon name="plus" size={16} />
              <span>Add Driver</span>
            </button>
          )
        }
      />

      {/* Clean Two-Section Internal Tab Navigation */}
      <div className="amb-tabs" role="tablist" aria-label="Ambulance module sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'vehicles'}
          className={`amb-tab ${activeTab === 'vehicles' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('vehicles')}
        >
          <Icon name="ambulance" size={16} />
          <span>Vehicle Management</span>
          <span className="amb-tab__count">{enrichedVehicles.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'drivers'}
          className={`amb-tab ${activeTab === 'drivers' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('drivers')}
        >
          <Icon name="users" size={16} />
          <span>Driver Management</span>
          <span className="amb-tab__count">{drivers.length}</span>
        </button>
      </div>

      {feedback && (
        <div className={`amb-feedback amb-feedback--${feedback.tone}`} role="status">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="amb-feedback__close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {/* Separate Section Content Areas (Never Crowded Together) */}
      {activeTab === 'vehicles' ? (
        <VehicleManagement
          vehicles={enrichedVehicles}
          driversById={driversById}
          activeEmergencyByVehicleId={activeEmergencyByVehicleId}
          searchTerm={vehSearch}
          onSearchChange={setVehSearch}
          typeFilter={vehTypeFilter}
          onTypeFilterChange={setVehTypeFilter}
          statusFilter={vehStatusFilter}
          onStatusFilterChange={setVehStatusFilter}
          onSelectVehicle={setSelectedVehicleId}
          onAddVehicle={() => setVehicleModal({ mode: 'add' })}
        />
      ) : (
        <DriverManagement
          drivers={drivers}
          vehicleByDriverId={vehicleByDriverId}
          searchTerm={drvSearch}
          onSearchChange={setDrvSearch}
          availabilityFilter={drvAvailFilter}
          onAvailabilityFilterChange={setDrvAvailFilter}
          onSelectDriver={setSelectedDriverId}
          onAddDriver={() => setDriverModal({ mode: 'add' })}
        />
      )}

      {/* Dedicated Detail Drawers */}
      {selectedVehicle && (
        <AmbulanceDetails
          vehicle={selectedVehicle}
          assignedDriver={
            selectedVehicle.assignedDriverId
              ? driversById[selectedVehicle.assignedDriverId]
              : null
          }
          activeEmergencyRef={activeEmergencyByVehicleId[selectedVehicle.id] || null}
          onEdit={(v) => {
            setSelectedVehicleId(null);
            setVehicleModal({ mode: 'edit', vehicle: v });
          }}
          onChangeStatus={handleChangeVehicleStatus}
          onMarkMaintenance={handleMarkMaintenance}
          onClose={() => setSelectedVehicleId(null)}
        />
      )}

      {selectedDriver && (
        <DriverDetails
          driver={selectedDriver}
          assignedVehicle={vehicleByDriverId[selectedDriver.id] || null}
          isActivelyTransporting={Boolean(
            vehicleByDriverId[selectedDriver.id] &&
              activeEmergencyByVehicleId[vehicleByDriverId[selectedDriver.id].id]
          )}
          onEdit={(d) => {
            setSelectedDriverId(null);
            setDriverModal({ mode: 'edit', driver: d });
          }}
          onUpdateAvailability={handleUpdateDriverAvailability}
          onDeactivate={handleDeactivateDriver}
          onClose={() => setSelectedDriverId(null)}
        />
      )}

      {/* Add / Edit Modals */}
      {vehicleModal && (
        <VehicleFormModal
          mode={vehicleModal.mode}
          initialVehicle={vehicleModal.vehicle || null}
          existingVehicles={vehicles}
          drivers={drivers}
          onSave={handleSaveVehicle}
          onClose={() => setVehicleModal(null)}
        />
      )}

      {driverModal && (
        <DriverFormModal
          mode={driverModal.mode}
          initialDriver={driverModal.driver || null}
          existingDrivers={drivers}
          onSave={handleSaveDriver}
          onClose={() => setDriverModal(null)}
        />
      )}
    </div>
  );
}
