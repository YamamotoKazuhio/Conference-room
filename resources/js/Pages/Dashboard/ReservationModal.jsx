import React, { useState, useMemo, useEffect } from 'react';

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
    unavailableEquipmentIds = [],
    equipmentAvailabilityMap = {},
}) {
    // 予約可能な時間帯の定義
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

    // プリセット会議名
    const presets = ['定例会議', '個別打ち合わせ', '個人作業', '来客対応'];

    // 「種類 ＞ 管理番号」の2段階プルダウン用ステート
    const [selectedTypeId, setSelectedTypeId] = useState('');
    const [selectedEquipmentId, setSelectedEquipmentId] = useState('');

    // 重複判定ロジック
    const checkOverlap = () => {
        return reservations.some((res) => {
            if (formData.id && res.id === formData.id) return false;
            const isSameDate = res.date === formData.date;
            const isSameRoom = String(res.meeting_room_id) === String(formData.meeting_room_id);
            const isOverlappingTime = formData.start_time < res.end_time && formData.end_time > res.start_time;
            return isSameDate && isSameRoom && isOverlappingTime;
        });
    };

    const isOverlapping = checkOverlap();

    // 編集対象の予約があるか確認
    const targetReservation = formData.id
        ? reservations.find((r) => r.id === formData.id)
        : null;

    // 権限の判定ロジック
    const isOwner = formData.user_id
        ? authUserId === formData.user_id
        : authUserId === targetReservation?.user_id;
    const canDelete = formData.id && (isAdmin || isOwner);

    // 備品一覧から種類リストを抽出
    const equipmentTypes = useMemo(() => {
        const typeMap = new Map();
        (availableEquipments || []).forEach((eq) => {
            const typeId = eq.equipment_type_id ?? eq.type?.id;
            const typeName = eq.type?.name;
            if (typeId && typeName && !typeMap.has(String(typeId))) {
                typeMap.set(String(typeId), { id: String(typeId), name: typeName });
            }
        });
        return Array.from(typeMap.values());
    }, [availableEquipments]);

    // 選択された種類に属する備品一覧
    const equipmentsByType = useMemo(() => {
        if (!selectedTypeId) return [];
        return (availableEquipments || []).filter(
            (eq) => String(eq.equipment_type_id ?? eq.type?.id ?? '') === String(selectedTypeId)
        );
    }, [availableEquipments, selectedTypeId]);

    const currentEquipmentIds = Array.isArray(formData.equipment_ids) ? formData.equipment_ids : [];

    // 対象備品が選択不可か判定（既に選択済みのものは除外リストに含まれていても解除可能にする）
    const getUnavailableReason = (eqId) => {
        const numericId = Number(eqId);
        if (currentEquipmentIds.some((id) => Number(id) === numericId)) {
            return null;
        }
        const mapInfo = equipmentAvailabilityMap[numericId];
        if (mapInfo?.unavailable) {
            return mapInfo.reason || '利用不可';
        }
        if (unavailableEquipmentIds.some((id) => Number(id) === numericId)) {
            return '貸出中・貸出予定';
        }
        return null;
    };

    // 種類変更時に管理番号選択をリセット
    const handleTypeChange = (e) => {
        setSelectedTypeId(e.target.value);
        setSelectedEquipmentId('');
    };

    // 選択中の管理番号が利用不可になったら選択解除
    useEffect(() => {
        if (!selectedEquipmentId) return;
        if (getUnavailableReason(selectedEquipmentId)) {
            setSelectedEquipmentId('');
        }
    }, [
        selectedEquipmentId,
        unavailableEquipmentIds,
        equipmentAvailabilityMap,
        formData.date,
        formData.start_time,
        formData.end_time,
    ]);

    // 管理番号を追加
    const handleAddEquipment = () => {
        if (!selectedEquipmentId) return;
        const equipId = Number(selectedEquipmentId);
        if (getUnavailableReason(equipId)) return;
        if (currentEquipmentIds.some((id) => Number(id) === equipId)) return;

        setFormData({
            ...formData,
            equipment_ids: [...currentEquipmentIds, equipId],
        });
        setSelectedEquipmentId('');
    };

    // 選択済み備品を削除
    const handleRemoveEquipment = (equipId) => {
        setFormData({
            ...formData,
            equipment_ids: currentEquipmentIds.filter((id) => Number(id) !== Number(equipId)),
        });
    };

    // IDから備品オブジェクトを取得
    const findEquipmentById = (equipId) =>
        (availableEquipments || []).find((eq) => Number(eq.id) === Number(equipId));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h3 className="text-xl font-bold mb-6 text-gray-800">
                    {formData.id ? '予約の編集' : '新規予約'}
                </h3>

                {isOverlapping && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        <p className="text-sm font-bold">警告: 選択した日時・時間帯は既に予約で埋まっています。</p>
                    </div>
                )}

                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">予約日</label>
                        <input
                            type="date"
                            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">会議室</label>
                        <select
                            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={formData.meeting_room_id}
                            onChange={(e) => setFormData({ ...formData, meeting_room_id: e.target.value })}
                        >
                            {rooms.map((room) => (
                                <option key={room.id} value={room.id}>
                                    {room.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">会議名</label>

                        <div className="flex gap-2 mb-2 flex-wrap">
                            {presets.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, title: preset })}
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
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                            >
                                {timeSlots.map((time) => (
                                    <option key={time} value={time}>
                                        {time}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="w-1/2">
                            <label className="block text-sm font-semibold text-gray-700 mb-1">終了時間</label>
                            <select
                                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={formData.end_time}
                                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                            >
                                {timeSlots
                                    .filter((time) => time > formData.start_time)
                                    .map((time) => (
                                        <option key={time} value={time}>
                                            {time}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    {/* 備品選択エリア：種類（プルダウン）＞ 管理番号（プルダウン） */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            備品（複数選択可）
                        </label>

                        <div className="border p-3 rounded bg-gray-50 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="modal-equipment-type"
                                        className="block text-xs font-semibold text-gray-600 mb-1"
                                    >
                                        ① 種類
                                    </label>
                                    <select
                                        id="modal-equipment-type"
                                        value={selectedTypeId}
                                        onChange={handleTypeChange}
                                        className="w-full border border-gray-300 p-2 rounded bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    >
                                        <option value="">種類を選択</option>
                                        {equipmentTypes.map((type) => (
                                            <option key={type.id} value={type.id}>
                                                {type.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="modal-equipment-number"
                                        className="block text-xs font-semibold text-gray-600 mb-1"
                                    >
                                        ② 管理番号
                                    </label>
                                    <select
                                        id="modal-equipment-number"
                                        value={selectedEquipmentId}
                                        onChange={(e) => setSelectedEquipmentId(e.target.value)}
                                        disabled={!selectedTypeId}
                                        className="w-full border border-gray-300 p-2 rounded bg-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100 disabled:text-gray-400"
                                    >
                                        <option value="">
                                            {selectedTypeId ? '管理番号を選択' : '先に種類を選択してください'}
                                        </option>
                                        {equipmentsByType.map((eq) => {
                                            const unavailableReason = getUnavailableReason(eq.id);
                                            const isAlreadyAdded = currentEquipmentIds.some(
                                                (id) => Number(id) === Number(eq.id)
                                            );
                                            const isDisabled = Boolean(unavailableReason) || isAlreadyAdded;

                                            let suffix = '';
                                            if (unavailableReason) {
                                                suffix = `（${unavailableReason}・選択不可）`;
                                            } else if (isAlreadyAdded) {
                                                suffix = '（追加済み）';
                                            }

                                            return (
                                                <option
                                                    key={eq.id}
                                                    value={eq.id}
                                                    disabled={isDisabled}
                                                >
                                                    {eq.inventory_number}
                                                    {eq.product_name ? ` - ${eq.product_name}` : ''}
                                                    {suffix}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={handleAddEquipment}
                                    disabled={!selectedEquipmentId}
                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold px-3 py-1.5 rounded transition"
                                >
                                    ＋ 備品を追加
                                </button>
                            </div>

                            {/* 追加済みの備品一覧 */}
                            <div className="pt-2 border-t">
                                <div className="text-xs font-semibold text-gray-600 mb-1.5">
                                    選択中の備品（{currentEquipmentIds.length}件）
                                </div>
                                {currentEquipmentIds.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {currentEquipmentIds.map((equipId) => {
                                            const eq = findEquipmentById(equipId);
                                            const label = eq
                                                ? `${eq.type?.name ?? '備品'}（${eq.inventory_number}）`
                                                : `備品ID: ${equipId}`;

                                            return (
                                                <span
                                                    key={equipId}
                                                    className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-medium px-2.5 py-1 rounded-full"
                                                >
                                                    <span>{label}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveEquipment(equipId)}
                                                        className="text-indigo-600 hover:text-red-600 font-bold leading-none"
                                                        aria-label={`${label}を削除`}
                                                    >
                                                        ×
                                                    </button>
                                                </span>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-xs text-gray-400">
                                        備品は選択されていません
                                    </div>
                                )}
                            </div>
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
                                className={`px-5 py-2 rounded shadow transition duration-200 ${
                                    isOverlapping
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                }`}
                            >
                                {isOverlapping ? '予約不可' : '保存'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}