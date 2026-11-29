import { useMemo } from 'react';
import Card from '../../../../../components/ui/Card.jsx';
import Icon from '../../../../../components/ui/Icon.jsx';
import { ROOM_CATEGORIES, BED_STATUSES } from '../data/bedsMock.js';
import { BedStatusPill } from './EmergencyBedsSection.jsx';

export default function RoomBedGrid({
  rooms,
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  roomTypeFilter,
  onRoomTypeFilterChange,
  bedStatusFilter,
  onBedStatusFilterChange,
  onSelectBed,
}) {
  const filteredRooms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return rooms
      .filter((room) => {
        if (categoryFilter !== 'All' && room.category !== categoryFilter) return false;
        if (roomTypeFilter !== 'All' && room.roomType !== roomTypeFilter) return false;

        const matchingBeds = room.beds.filter((bed) => {
          const matchesStatus = bedStatusFilter === 'All' || bed.status === bedStatusFilter;
          const matchesQuery =
            !q ||
            `${room.roomNumber} ${bed.id} ${bed.patientName || ''}`.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return matchingBeds.length > 0;
      })
      .map((room) => ({
        ...room,
        visibleBeds: room.beds.filter((bed) => {
          const matchesStatus = bedStatusFilter === 'All' || bed.status === bedStatusFilter;
          const matchesQuery =
            !q ||
            `${room.roomNumber} ${bed.id} ${bed.patientName || ''}`.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        }),
      }));
  }, [rooms, searchTerm, categoryFilter, roomTypeFilter, bedStatusFilter]);

  return (
    <Card
      title="Individual Rooms & Beds"
      subtitle={`Showing ${filteredRooms.length} of ${rooms.length} inpatient rooms · Click any bed tile to inspect, assign, or update maintenance`}
      flush
      ripple="subtle"
    >
      <div className="rb-toolbar">
        <div className="rb-toolbar__controls">
          <label className="rb-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search room number or bed ID…"
              aria-label="Search rooms and beds"
            />
          </label>

          <select
            className="rb-select"
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            aria-label="Filter by room category"
          >
            <option value="All">All Categories</option>
            {ROOM_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.key}
              </option>
            ))}
          </select>

          <select
            className="rb-select"
            value={roomTypeFilter}
            onChange={(e) => onRoomTypeFilterChange(e.target.value)}
            aria-label="Filter by room type"
          >
            <option value="All">All Room Types</option>
            <option value="Single-bed">Single-bed</option>
            <option value="Double-bed">Double-bed</option>
          </select>

          <select
            className="rb-select"
            value={bedStatusFilter}
            onChange={(e) => onBedStatusFilterChange(e.target.value)}
            aria-label="Filter by bed status"
          >
            <option value="All">All Bed Statuses</option>
            {BED_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredRooms.length === 0 ? (
        <div className="rb-empty">No rooms or beds match your current search and filters.</div>
      ) : (
        <div className="rb-rooms-grid">
          {filteredRooms.map((room) => (
            <div key={room.roomNumber} className="rb-room-box">
              <div className="rb-room-box__top">
                <div>
                  <div className="rb-room-num">Room {room.roomNumber}</div>
                  <div className="rb-room-sub">
                    {room.category} · {room.floor}
                  </div>
                </div>
                <span className="rb-room-type">
                  {room.roomType} ({room.beds.length})
                </span>
              </div>

              <div className="rb-beds-list">
                {room.visibleBeds.map((bed) => {
                  const slug =
                    bed.status === 'Under Maintenance' ? 'maintenance' : bed.status.toLowerCase();
                  return (
                    <button
                      key={bed.id}
                      type="button"
                      className={`rb-bed-tile rb-bed-tile--${slug}`}
                      onClick={() => onSelectBed({ isEmergency: false, roomNumber: room.roomNumber, bedId: bed.id })}
                    >
                      <div className="rb-bed-tile__top">
                        <strong className="mono">Bed {bed.id}</strong>
                        <BedStatusPill status={bed.status} />
                      </div>
                      <div className="rb-bed-tile__sub">
                        {bed.patientName
                          ? `${bed.patientName}${bed.admissionRef ? ` · ${bed.admissionRef}` : ''}`
                          : bed.maintenanceNote
                            ? bed.maintenanceNote
                            : 'Available for admission'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
