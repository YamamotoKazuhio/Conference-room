import React from "react";
import { usePage, router } from "@inertiajs/react";

export default function Timeline({
    selectedDate,
    reservations,
    rooms,
    setFormData,
    setShowModal,
}) {
    // Inertiaのページプロパティからログインユーザー情報を取得
    const { auth } = usePage().props;
    const timeSlots = [
        "09:00",
        "10:00",
        "11:00",
        "13:00",
        "14:00",
        "15:00",
        "16:00",
        "17:00",
    ];

    return (
        <div className="bg-white p-6 rounded shadow-sm">
            <h3 className="font-bold mb-4">{selectedDate} の予約状況</h3>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse border">
                    <thead>
                        <tr>
                            <th className="border p-2">会議室</th>
                            <th className="border p-2">収容人数</th>
                            {timeSlots.map((t) => (
                                <th key={t} className="border p-2">
                                    {t}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map((room) => (
                            <tr key={room.id}>
                                <td className="border p-2 font-bold">
                                    {room.name}
                                </td>
                                <td className="border p-2 text-center">
                                    {room.capacity}名
                                </td>
                                {timeSlots.map((time) => {
                                    const existing = reservations.find(
                                        (r) =>
                                            r.date === selectedDate &&
                                            r.meeting_room_id === room.id &&
                                            r.start_time === time,
                                    );

                                    return (
                                        <td
                                            key={time}
                                            className={`border p-2 h-12 cursor-pointer ${existing ? "bg-indigo-50" : "hover:bg-gray-100"}`}
                                            // 1. ドラッグ可能にする
                                            draggable={!!existing}
                                            // 2. ドラッグ開始時の処理
                                            onDragStart={(e) => {
                                                if (existing) {
                                                    e.dataTransfer.setData(
                                                        "reservationId",
                                                        existing.id,
                                                    );
                                                    console.log(
                                                        "ドラッグ開始: 予約ID",
                                                        existing.id,
                                                    );
                                                }
                                            }}
                                            // 3. ドロップを受け入れるための設定
                                            onDragOver={(e) =>
                                                e.preventDefault()
                                            }
                                            // 4. ドロップ時の処理
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const reservationId =
                                                    e.dataTransfer.getData(
                                                        "reservationId",
                                                    );

                                                // サーバーへ移動リクエストを送信
                                                router.put(
                                                    `/reservations/${reservationId}/move`,
                                                    {
                                                        date: selectedDate,
                                                        start_time: time,
                                                        meeting_room_id:
                                                            room.id,
                                                    },
                                                    {
                                                        preserveScroll: true,
                                                        onSuccess: () =>
                                                            console.log(
                                                                "移動完了",
                                                            ),
                                                        onError: (err) =>
                                                            alert(
                                                                err.error ||
                                                                    "移動に失敗しました",
                                                            ),
                                                    },
                                                );
                                            }}
                                            onClick={() => {
                                                if (existing) {
                                                    // 予約がある場合：本人または管理者のみ編集許可
                                                    const isOwner =
                                                        auth?.user?.id ===
                                                        existing.user_id;
                                                    const isAdmin =
                                                        auth?.user?.role ===
                                                            "admin" ||
                                                        auth?.user?.is_admin ===
                                                            1 ||
                                                        auth?.user?.is_admin ===
                                                            true;

                                                    if (isOwner || isAdmin) {
                                                        setFormData({
                                                            ...existing,
                                                            equipment_ids:
                                                                existing.equipments
                                                                    ? existing.equipments.map(
                                                                          (e) =>
                                                                              e.id,
                                                                      )
                                                                    : [],
                                                        });
                                                        setShowModal(true);
                                                    } else {
                                                        alert(
                                                            "他人の予約は編集できません。",
                                                        );
                                                    }
                                                } else {
                                                    // 予約がない場合：新規予約作成
                                                    setFormData({
                                                        id: null,
                                                        meeting_room_id:
                                                            room.id,
                                                        title: "",
                                                        date: selectedDate,
                                                        start_time: time,
                                                        end_time: `${parseInt(time.split(":")[0]) + 1}:00`,
                                                        equipment_ids: [],
                                                    });
                                                    setShowModal(true);
                                                }
                                            }}
                                        >
                                            {existing?.title || ""}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
