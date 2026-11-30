import React, { useState } from 'react';
import { router, usePage, Head } from '@inertiajs/react';
import Timeline from './Timeline';
import ReservationModal from './ReservationModal';

function normalizeTimeToMinutes(timeStr) {
    if (!timeStr) return null;
    const parts = String(timeStr).split(':');
    const hour = parseInt(parts[0], 10);
    const minute = parseInt(parts[1] || '0', 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
    return hour * 60 + minute;
}

export default function TimelinePage({ selectedDate, reservations, rooms, allEquipments }) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({});

    // サブディレクトリ環境を動的に判定するベースパス
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    const isAdmin =
        auth?.user?.role === 'admin' ||
        auth?.user?.is_admin === 1 ||
        auth?.user?.is_admin === true;

    // 予約期間内の貸出中・貸出予定およびメンテナンス中の備品ステータス情報を算出
    const getEquipmentAvailabilityMap = (targetDate, startTime, endTime, currentReservationId = null) => {
        const statusMap = {};
        const targetStart = normalizeTimeToMinutes(startTime);
        const targetEnd = normalizeTimeToMinutes(endTime);
        const effectiveDate = targetDate || selectedDate;

        (allEquipments || []).forEach((eq) => {
            // 1. メンテナンス期間チェック
            const isMaintenance =
                Array.isArray(eq.unavailable_periods) &&
                eq.unavailable_periods.some((period) => {
                    if (!effectiveDate || !period.start_date || !period.end_date) return false;
                    return effectiveDate >= period.start_date && effectiveDate <= period.end_date;
                });

            if (isMaintenance) {
                statusMap[eq.id] = { unavailable: true, reason: 'メンテ中' };
                return;
            }

            // 2. 選択日の予約一覧から時間帯重複＆貸出中/貸出予定チェック
            const matchedReservation = (reservations || []).find((res) => {
                if (currentReservationId && Number(res.id) === Number(currentReservationId)) {
                    return false;
                }
                const resDate = res.date ? String(res.date).slice(0, 10) : '';
                if (effectiveDate && resDate && effectiveDate !== resDate) {
                    return false;
                }

                const resStart = normalizeTimeToMinutes(res.start_time);
                const resEnd = normalizeTimeToMinutes(res.end_time);
                const isTimeOverlap =
                    targetStart !== null &&
                    targetEnd !== null &&
                    resStart !== null &&
                    resEnd !== null &&
                    targetStart < resEnd &&
                    targetEnd > resStart;

                if (!isTimeOverlap) return false;

                return (
                    Array.isArray(res.equipments) &&
                    res.equipments.some((item) => Number(item.id) === Number(eq.id))
                );
            });

            if (matchedReservation) {
                const matchedEquip = matchedReservation.equipments.find(
                    (item) => Number(item.id) === Number(eq.id)
                );
                const pivotStatus = matchedEquip?.pivot?.status;
                if (pivotStatus === 'renting') {
                    statusMap[eq.id] = { unavailable: true, reason: '貸出中' };
                } else {
                    statusMap[eq.id] = { unavailable: true, reason: '貸出予定' };
                }
                return;
            }

            // 3. 備品側リレーションに貸出中（renting）が含まれる場合もガード
            const hasActiveRenting =
                Array.isArray(eq.reservations) &&
                eq.reservations.some((res) => {
                    if (currentReservationId && Number(res.id) === Number(currentReservationId)) {
                        return false;
                    }
                    const resDate = res.date ? String(res.date).slice(0, 10) : '';
                    if (effectiveDate && resDate && effectiveDate !== resDate) {
                        return false;
                    }
                    const resStart = normalizeTimeToMinutes(res.start_time);
                    const resEnd = normalizeTimeToMinutes(res.end_time);
                    const isTimeOverlap =
                        targetStart !== null &&
                        targetEnd !== null &&
                        resStart !== null &&
                        resEnd !== null &&
                        targetStart < resEnd &&
                        targetEnd > resStart;

                    return isTimeOverlap && res.pivot?.status === 'renting';
                });

            if (hasActiveRenting) {
                statusMap[eq.id] = { unavailable: true, reason: '貸出中' };
            }
        });

        return statusMap;
    };

    const handleBackToCalendar = () => {
        const month = selectedDate ? selectedDate.substring(0, 7) : null;
        router.get(`${currentSubdirBase}/dashboard`, month ? { month } : {});
    };

    const handleSave = (e) => {
        e.preventDefault();
        const url = formData.id
            ? `${currentSubdirBase}/reservations/${formData.id}`
            : `${currentSubdirBase}/reservations`;
        const method = formData.id ? 'put' : 'post';

        router[method](url, formData, {
            onSuccess: () => setShowModal(false),
            preserveScroll: true,
        });
    };

    const handleDelete = () => {
        if (confirm('この予約を削除しますか？')) {
            router.delete(`${currentSubdirBase}/reservations/${formData.id}`, {
                onSuccess: () => setShowModal(false),
                preserveScroll: true,
            });
        }
    };

    const equipmentAvailabilityMap = getEquipmentAvailabilityMap(
        formData.date,
        formData.start_time,
        formData.end_time,
        formData.id
    );

    const unavailableEquipmentIds = Object.entries(equipmentAvailabilityMap)
        .filter(([, info]) => info.unavailable)
        .map(([id]) => Number(id));

    return (
        <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
            <Head title={`${selectedDate} の予約状況`} />

            <div className="flex justify-between items-center mb-6">
                <button
                    onClick={handleBackToCalendar}
                    className="text-indigo-600 font-bold hover:underline"
                >
                    ← カレンダーに戻る
                </button>
                <h1 className="text-2xl font-bold text-gray-800">{selectedDate} の予約</h1>
            </div>

            <Timeline
                selectedDate={selectedDate}
                reservations={reservations}
                rooms={rooms}
                setFormData={setFormData}
                setShowModal={setShowModal}
            />

            {showModal && (
                <ReservationModal
                    {...{
                        formData,
                        setFormData,
                        rooms,
                        handleSave,
                        handleDelete,
                        setShowModal,
                        isAdmin,
                        reservations,
                    }}
                    authUserId={auth?.user?.id}
                    availableEquipments={allEquipments}
                    unavailableEquipmentIds={unavailableEquipmentIds}
                    equipmentAvailabilityMap={equipmentAvailabilityMap}
                />
            )}
        </div>
    );
}