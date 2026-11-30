import React, { useState, useMemo } from 'react';
import { usePage } from '@inertiajs/react';

const HOURS = [
    '9:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
];

const SECURITY_LEVEL_OPTIONS = ['A', 'B', 'C', 'D'];
const DEPARTMENT_OPTIONS = ['-', '総務部', '営業部', '開発部', '製造部', 'システム部'];

function normalizeTimeToMinutes(timeStr) {
    if (!timeStr) return null;
    const parts = String(timeStr).split(':');
    const hour = parseInt(parts[0], 10);
    const minute = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
    return hour * 60 + minute;
}

function formatHourStart(hourLabel) {
    const hour = parseInt(String(hourLabel).split(':')[0], 10);
    return `${String(hour).padStart(2, '0')}:00`;
}

function formatHourEnd(hourLabel) {
    const hour = parseInt(String(hourLabel).split(':')[0], 10);
    return `${String(hour + 1).padStart(2, '0')}:00`;
}

export function canReserveRoom(room, user) {
    if (!user || !room) return false;

    const isAdmin =
        user.is_admin === 1 ||
        user.is_admin === true ||
        String(user.role || '').toLowerCase() === 'admin';

    if (isAdmin) {
        return true;
    }

    const userDept = (user.department || '').trim();
    const roomLevel = (room.security_level || '').trim();
    const roomDept = (room.department || '').trim();

    if (userDept === '総務部') {
        return roomLevel === 'A' || (roomDept !== '' && roomDept !== '-' && roomDept === '総務部');
    }

    const rawClass =
        user.user_class ??
        user.class_name ??
        user.class ??
        user.rank ??
        user.role ??
        '';
    const userClass = String(rawClass).trim().toLowerCase();
    const matchesOwnDept =
        userDept !== '' && roomDept !== '' && roomDept !== '-' && roomDept === userDept;

    if (userClass === 'class_b' || userClass === 'classk') {
        return roomLevel === 'A' || roomLevel === 'D' || matchesOwnDept;
    }

    if (userClass === 'class_na') {
        return roomLevel === 'A' || matchesOwnDept;
    }

    return false;
}

export default function Timeline({
    selectedDate,
    reservations = [],
    rooms = [],
    setFormData,
    setShowModal,
}) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const [selectedSecurityLevel, setSelectedSecurityLevel] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');

    const filteredRooms = useMemo(() => {
        return rooms.filter((room) => {
            if (
                selectedSecurityLevel &&
                (room.security_level ?? '') !== selectedSecurityLevel
            ) {
                return false;
            }
            if (selectedDepartment && (room.department ?? '') !== selectedDepartment) {
                return false;
            }
            return true;
        });
    }, [rooms, selectedSecurityLevel, selectedDepartment]);

    const handleResetFilters = () => {
        setSelectedSecurityLevel('');
        setSelectedDepartment('');
    };

    const handleSlotClick = (room, hourLabel) => {
        if (!canReserveRoom(room, currentUser)) {
            alert('この会議室を予約する権限がありません。');
            return;
        }

        const startTime = formatHourStart(hourLabel);
        const endTime = formatHourEnd(hourLabel);

        setFormData({
            meeting_room_id: room.id,
            title: '',
            date: selectedDate,
            start_time: startTime,
            end_time: endTime,
            equipment_ids: [],
        });
        setShowModal(true);
    };

    const handleReservationClick = (e, reservation) => {
        e.stopPropagation();
        setFormData({
            ...reservation,
            equipment_ids: Array.isArray(reservation.equipments)
                ? reservation.equipments.map((eq) => eq.id)
                : [],
        });
        setShowModal(true);
    };

    const getReservationsForSlot = (roomId, hourLabel) => {
        const slotStart = normalizeTimeToMinutes(formatHourStart(hourLabel));
        const slotEnd = normalizeTimeToMinutes(formatHourEnd(hourLabel));
        if (slotStart === null || slotEnd === null) return [];

        return reservations.filter((res) => {
            if (Number(res.meeting_room_id) !== Number(roomId)) return false;

            const resStart = normalizeTimeToMinutes(res.start_time);
            const resEnd = normalizeTimeToMinutes(res.end_time);
            if (resStart === null || resEnd === null) return false;

            return resStart < slotEnd && resEnd > slotStart;
        });
    };

    return (
        <div className="space-y-4">
            {/* 絞り込み検索枠（セキュリティレベル・部署） */}
            <div className="bg-white p-4 rounded-lg shadow">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label
                            htmlFor="timeline-security-level"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            セキュリティレベル
                        </label>
                        <select
                            id="timeline-security-level"
                            className="w-full border border-gray-300 p-2 rounded bg-white text-sm"
                            value={selectedSecurityLevel}
                            onChange={(e) => setSelectedSecurityLevel(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {SECURITY_LEVEL_OPTIONS.map((level) => (
                                <option key={level} value={level}>
                                    {level}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="timeline-department"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            部署
                        </label>
                        <select
                            id="timeline-department"
                            className="w-full border border-gray-300 p-2 rounded bg-white text-sm"
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {DEPARTMENT_OPTIONS.map((dept) => (
                                <option key={dept} value={dept}>
                                    {dept}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3">
                        <span className="text-sm text-gray-600">
                            表示: {filteredRooms.length} / {rooms.length} 件
                        </span>
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm px-3 py-2 rounded transition-colors"
                        >
                            条件クリア
                        </button>
                    </div>
                </div>
            </div>

            {/* タイムライン表 */}
            <div className="overflow-x-auto bg-white rounded-lg shadow">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100 border-b text-gray-700">
                            <th className="p-2.5 border whitespace-nowrap">セキュリティレベル</th>
                            <th className="p-2.5 border whitespace-nowrap">エリア</th>
                            <th className="p-2.5 border whitespace-nowrap">部署</th>
                            <th className="p-2.5 border whitespace-nowrap">会議室名</th>
                            <th className="p-2.5 border whitespace-nowrap">収容人数</th>
                            {HOURS.map((hour) => (
                                <th
                                    key={hour}
                                    className="p-2.5 border whitespace-nowrap min-w-[96px] text-center"
                                >
                                    {hour}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRooms.length > 0 ? (
                            filteredRooms.map((room) => {
                                const reservable = canReserveRoom(room, currentUser);
                                return (
                                    <tr
                                        key={room.id}
                                        className={`border-b ${
                                            reservable
                                                ? 'hover:bg-gray-50'
                                                : 'bg-gray-100/70 text-gray-400'
                                        }`}
                                    >
                                        <td className="p-2.5 border text-center whitespace-nowrap">
                                            {room.security_level || '-'}
                                        </td>
                                        <td className="p-2.5 border text-center whitespace-nowrap">
                                            {room.area || '-'}
                                        </td>
                                        <td className="p-2.5 border text-center whitespace-nowrap">
                                            {room.department || '-'}
                                        </td>
                                        <td className="p-2.5 border font-medium whitespace-nowrap">
                                            {room.name}
                                        </td>
                                        <td className="p-2.5 border text-center whitespace-nowrap">
                                            {room.capacity ?? 0} 人
                                        </td>
                                        {HOURS.map((hour) => {
                                            const slotReservations = getReservationsForSlot(room.id, hour);
                                            return (
                                                <td
                                                    key={hour}
                                                    onClick={() => handleSlotClick(room, hour)}
                                                    className={`p-1.5 border align-top h-16 ${
                                                        reservable
                                                            ? 'cursor-pointer hover:bg-indigo-50 transition-colors'
                                                            : 'cursor-not-allowed bg-gray-100'
                                                    }`}
                                                >
                                                    {slotReservations.map((res) => (
                                                        <div
                                                            key={res.id}
                                                            onClick={(e) => handleReservationClick(e, res)}
                                                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs rounded px-2 py-1 mb-1 truncate shadow-sm cursor-pointer"
                                                            title={`${res.title || '予約'} (${(res.start_time || '').slice(0, 5)} - ${(res.end_time || '').slice(0, 5)})`}
                                                        >
                                                            {res.title || '予約あり'}
                                                        </div>
                                                    ))}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={5 + HOURS.length} className="p-6 text-center text-gray-500">
                                    条件に一致する会議室がありません。
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}