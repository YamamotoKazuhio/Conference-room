import React, { useState } from 'react';
import { router, usePage, Head } from '@inertiajs/react';
import Timeline from './Timeline';
import ReservationModal from './ReservationModal';

export default function TimelinePage({ selectedDate, reservations, rooms, allEquipments }) {
    const { auth } = usePage().props;
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({});
    
    const isAdmin = auth?.user?.role === "admin" || auth?.user?.is_admin === 1 || auth?.user?.is_admin === true;

    // 予約と重複している備品IDを抽出する関数
    const getUnavailableEquipmentIds = (startTime, endTime, currentReservationId = null) => {
        if (!startTime || !endTime) return [];
        
        const overlapping = reservations.filter(res => {
            if (currentReservationId && res.id === currentReservationId) return false;
            // 時間の重複判定
            return (startTime < res.end_time && endTime > res.start_time);
        });
        
        return overlapping.flatMap(res => res.equipments?.map(e => e.id) || []);
    };

    // 予約編集時のハンドラ（Timelineコンポーネントから呼び出されることを想定）
    const handleEdit = (reservation) => {
    // 1. console.log は setFormData の外で実行する
    console.log("デバッグ用:", reservation);

    // 2. setFormData にはデータオブジェクトのみを渡す
    setFormData({
        ...reservation,
        // 備品IDを配列として抽出
        equipment_ids: reservation.equipments ? reservation.equipments.map(e => e.id) : []
    });

    setShowModal(true);
};

    // 新規予約作成時のハンドラ
    const handleCreate = (room_id, time) => {
        setFormData({
            meeting_room_id: room_id,
            title: '',
            date: selectedDate,
            start_time: time,
            end_time: `${parseInt(time.split(':')[0]) + 1}:00`,
            equipment_ids: []
        });
        setShowModal(true);
    };

    const handleBackToCalendar = () => {
        const month = selectedDate ? selectedDate.substring(0, 7) : null;
        router.get('/dashboard', month ? { month } : {});
    };

    const handleSave = (e) => {
        e.preventDefault();
        const url = formData.id ? `/reservations/${formData.id}` : "/reservations";
        const method = formData.id ? "put" : "post";
        
        router[method](url, formData, { 
            onSuccess: () => setShowModal(false),
            preserveScroll: true 
        });
    };

    const handleDelete = () => {
        if (confirm("この予約を削除しますか？")) {
            router.delete(`/reservations/${formData.id}`, { 
                onSuccess: () => setShowModal(false),
                preserveScroll: true 
            });
        }
    };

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
                setFormData={setFormData} // 必要に応じてhandleEdit/handleCreateを使用
                setShowModal={setShowModal} 
            />

            {showModal && (
                <ReservationModal 
                    {...{ 
                        formData,setFormData, rooms, handleSave, handleDelete, setShowModal, isAdmin, reservations 
                    }}
                    authUserId={auth?.user?.id}
                    availableEquipments={allEquipments}
                    unavailableEquipmentIds={getUnavailableEquipmentIds(
                        formData.start_time, formData.end_time, formData.id
                    )}
                />
            )}
        </div>
    );
}