import React from 'react';

export default function ReservationModal({ 
    formData, 
    setFormData, 
    rooms, 
    handleSave, 
    handleDelete, 
    setShowModal, 
    isAdmin, 
    authUserId,
    reservations,
    availableEquipments = [], 
    unavailableEquipmentIds = []
}) {
    // 予約可能な時間帯の定義
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
    
    // プリセット会議名
    const presets = ["定例会議", "個別打ち合わせ", "個人作業", "来客対応"];

    // 重複判定ロジック
    const checkOverlap = () => {
        return reservations.some(res => {
            if (formData.id && res.id === formData.id) return false;
            const isSameRoom = String(res.meeting_room_id) === String(formData.meeting_room_id);
            const isOverlappingTime = (formData.start_time < res.end_time && formData.end_time > res.start_time);
            return isSameRoom && isOverlappingTime;
        });
    };

    const isOverlapping = checkOverlap();

    // 編集対象の予約があるか確認
    const targetReservation = formData.id 
        ? reservations.find(r => r.id === formData.id) 
        : null;

    // 権限の判定ロジック
    const isOwner = formData.user_id 
        ? (authUserId === formData.user_id) 
        : (authUserId === targetReservation?.user_id);
    const canDelete = formData.id && (isAdmin || isOwner);

    // 備品の選択・解除切り替え処理
    const toggleEquipment = (equipId) => {
        const currentEquips = formData.equipment_ids || [];
        const newEquips = currentEquips.includes(equipId)
            ? currentEquips.filter(id => id !== equipId)
            : [...currentEquips, equipId];
        
        setFormData({...formData, equipment_ids: newEquips});
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-6 text-gray-800">
                    {formData.id ? "予約の編集" : "新規予約"}
                </h3>

                {isOverlapping && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <p className="text-sm font-bold">警告: 選択した時間帯は既に予約で埋まっています。</p>
                    </div>
                )}

                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">会議室</label>
                        <select 
                            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
                            value={formData.meeting_room_id} 
                            onChange={e => setFormData({...formData, meeting_room_id: e.target.value})}
                        >
                            {rooms.map(room => (
                                <option key={room.id} value={room.id}>{room.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">会議名</label>
                        
                        {/* プリセットボタンエリア */}
                        <div className="flex gap-2 mb-2 flex-wrap">
                            {presets.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setFormData({...formData, title: preset})}
                                    className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded border border-indigo-200 hover:bg-indigo-100 transition"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>

                        <input 
                            type="text" 
                            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
                            value={formData.title} 
                            onChange={e => setFormData({...formData, title: e.target.value})} 
                            placeholder="会議のタイトルを入力"
                            required 
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="w-1/2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">開始時間</label>
                            <select 
                                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.start_time} 
                                onChange={e => setFormData({...formData, start_time: e.target.value})}
                            >
                                {timeSlots.map(time => (
                                    <option key={time} value={time}>{time}</option>
                                ))}
                            </select>
                        </div>
                        <div className="w-1/2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">終了時間</label>
                            <select 
                                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.end_time} 
                                onChange={e => setFormData({...formData, end_time: e.target.value})}
                            >
                                {timeSlots
                                    .filter(time => time > formData.start_time)
                                    .map(time => (
                                        <option key={time} value={time}>{time}</option>
                                    ))
                                }
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">備品（複数選択可）</label>
                        <div className="grid grid-cols-1 gap-2 border p-3 rounded bg-gray-50 max-h-32 overflow-y-auto">
                            {availableEquipments.length > 0 ? availableEquipments.map(eq => {
                                const isUnavailable = unavailableEquipmentIds.includes(eq.id) && !formData.equipment_ids?.includes(eq.id);
                                return (
                                    <label key={eq.id} className={`flex items-center text-sm p-1 rounded ${isUnavailable ? 'text-gray-400 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-100'}`}>
                                        <input 
                                            type="checkbox" 
                                            className="mr-2"
                                            checked={formData.equipment_ids?.includes(eq.id) || false}
                                            onChange={() => toggleEquipment(eq.id)}
                                            disabled={isUnavailable}
                                        />
                                        <span className={isUnavailable ? 'line-through decoration-gray-400' : ''}>
                                            {eq.type.name} ({eq.inventory_number}) {isUnavailable ? '(予約済み)' : ''}
                                        </span>
                                    </label>
                                );
                            }) : <span className="text-sm text-gray-400 p-2">現在利用可能な備品はありません</span>}
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-8 pt-4 border-t">
                        {canDelete ? (
                            <button 
                                type="button" 
                                onClick={handleDelete} 
                                className="bg-red-500 text-white px-5 py-2 rounded shadow hover:bg-red-600 transition duration-200"
                            >
                                削除
                            </button>
                        ) : (
                            <div></div> 
                        )}

                        <div className="flex gap-3 ml-auto">
                            <button 
                                type="button" 
                                onClick={() => setShowModal(false)} 
                                className="bg-gray-200 text-gray-700 px-5 py-2 rounded hover:bg-gray-300 transition duration-200"
                            >
                                キャンセル
                            </button>
                            <button 
                                type="submit" 
                                disabled={isOverlapping}
                                className={`px-5 py-2 rounded shadow transition duration-200 ${isOverlapping ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                            >
                                {isOverlapping ? "予約不可" : "保存"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}