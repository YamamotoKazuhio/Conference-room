import React, { useState } from "react";
import { useForm, router, Link, Head } from "@inertiajs/react";

export default function EquipmentIndex({ equipments, types }) {
    // 種類追加用フォーム
    const {
        data: typeData,
        setData: setTypeData,
        post: postType,
    } = useForm({ name: "" });

    // 備品個体用フォーム（編集状態を管理するため初期値を柔軟に扱えるようにします）
    const {
        data: equipData,
        setData: setEquipData,
        post: postEquip,
        put: putEquip,
        reset: resetEquip,
    } = useForm({
        id: "",
        equipment_type_id: "",
        inventory_number: "",
        is_active: true,
    });

    const [isEditing, setIsEditing] = useState(false);

    const handleAddType = (e) => {
        e.preventDefault();
        postType("/admin/equipment-types", {
            onSuccess: () => setTypeData("name", ""),
        });
    };

    const handleSubmitEquip = (e) => {
        e.preventDefault();
        if (isEditing) {
            putEquip(`/admin/equipments/${equipData.id}`, {
                onSuccess: () => {
                    resetEquip();
                    setIsEditing(false);
                },
            });
        } else {
            postEquip("/admin/equipments", { onSuccess: () => resetEquip() });
        }
    };

    const handleEdit = (eq) => {
        setEquipData({
            id: eq.id,
            equipment_type_id: eq.equipment_type_id,
            inventory_number: eq.inventory_number,
            is_active: !!eq.is_active,
        });
        setIsEditing(true);
    };

    const updateStatus = (pivotId, newStatus) => {
        // 備品ID(eq.id)ではなく、中間テーブルのID(pivotId)をパスに含めます
        router.put(
            `/admin/reservation-equipments/${pivotId}/status`,
            { status: newStatus },
            {
                preserveScroll: true,
                onSuccess: () => {
                    // 必要であれば成功時のトースト通知などを追加
                    console.log("ステータスを更新しました");
                },
                onError: (errors) => {
                    console.error(errors);
                    alert("ステータスの更新に失敗しました");
                },
            },
        );
    };

    const handleDelete = (id) => {
        if (confirm("この備品を削除しますか？")) {
            router.delete(`/admin/equipments/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <Head title="備品管理" />
            <h1 className="text-2xl font-bold mb-6">備品管理</h1>
            <Link
                href="/admin/menu"
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </Link>

            {/* 備品種別登録 */}
            <div className="bg-white p-6 rounded shadow mb-6">
                <h2 className="text-lg font-semibold mb-4">備品種別の追加</h2>
                <form onSubmit={handleAddType} className="flex gap-4">
                    <input
                        type="text"
                        value={typeData.name}
                        placeholder="例: プロジェクター"
                        onChange={(e) => setTypeData("name", e.target.value)}
                        className="border p-2 rounded flex-1"
                        required
                    />
                    <button className="bg-blue-600 text-white px-4 py-2 rounded">
                        追加
                    </button>
                </form>
            </div>

            {/* 個体登録・編集 */}
            <div className="bg-white p-6 rounded shadow mb-6">
                <h2 className="text-lg font-semibold mb-4">
                    {isEditing ? "備品の編集" : "個体（管理番号）の登録"}
                </h2>
                <form
                    onSubmit={handleSubmitEquip}
                    className="flex flex-wrap gap-4 items-end"
                >
                    <select
                        value={equipData.equipment_type_id}
                        onChange={(e) =>
                            setEquipData("equipment_type_id", e.target.value)
                        }
                        className="border p-2 rounded"
                        required
                    >
                        <option value="">種類を選択</option>
                        {types.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                    <input
                        type="text"
                        value={equipData.inventory_number}
                        placeholder="管理番号 (例: PJ-001)"
                        onChange={(e) =>
                            setEquipData("inventory_number", e.target.value)
                        }
                        className="border p-2 rounded flex-1"
                        required
                    />
                    <label className="flex items-center gap-1 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={equipData.is_active}
                            onChange={(e) =>
                                setEquipData("is_active", e.target.checked)
                            }
                        />{" "}
                        有効
                    </label>
                    <button
                        className={`${isEditing ? "bg-yellow-600" : "bg-green-600"} text-white px-4 py-2 rounded`}
                    >
                        {isEditing ? "更新" : "登録"}
                    </button>
                    {isEditing && (
                        <button
                            type="button"
                            onClick={() => {
                                setIsEditing(false);
                                resetEquip();
                            }}
                            className="text-gray-500 underline"
                        >
                            キャンセル
                        </button>
                    )}
                </form>
            </div>

            {/* 一覧表示 */}
            <div className="bg-white p-6 rounded shadow">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2">種類</th>
                            <th className="border p-2">管理番号</th>
                            <th className="border p-2">状態</th>
                            <th className="border p-2">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {equipments.map((eq) => (
                            <tr key={eq.id}>
                                <td className="border p-2">{eq.type.name}</td>
                                <td className="border p-2">
                                    {eq.inventory_number}
                                </td>
                                <td className="border p-2">
                                    {/* メンテナンス情報の表示 */}
                                    {eq.unavailable_periods &&
                                        eq.unavailable_periods.length > 0 && (
                                            <div className="mt-1 p-1 bg-red-50 text-red-700 text-xs rounded border border-red-200 mb-2">
                                                <strong>メンテ中:</strong>
                                                <br />
                                                {eq.unavailable_periods
                                                    .map(
                                                        (p) =>
                                                            `${p.start_date}~${p.end_date}`,
                                                    )
                                                    .join(", ")}
                                            </div>
                                        )}

                                    {/* 予約情報（中間テーブルのステータスを利用） */}
                                    {eq.reservations &&
                                    eq.reservations.length > 0 ? (
                                        <div className="text-xs text-gray-600 mt-1 bg-gray-50 p-1 rounded">
                                            {eq.reservations.map((res) => {
                                                const dateObj = new Date(
                                                    res.date,
                                                );
                                                const dayOfWeek = [
                                                    "日", "月", "火", "水", "木", "金", "土",
                                                ][dateObj.getDay()];
                                                const formattedDate = `${dateObj.getFullYear()}/${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
                                                const startTime =
                                                    res.start_time.substring(0, 5,);
                                                const endTime =
                                                    res.end_time.substring(0, 5,);

                                                return (
                                                    <div
                                                        key={res.id}
                                                        className="mb-2 p-1 border-b last:border-0 last:mb-0"
                                                    >
                                                        <div className="font-bold text-blue-800">
                                                            {res.pivot
                                                                .status ===
                                                                "reserved" &&
                                                                "貸出予定"}
                                                            {res.pivot
                                                                .status ===
                                                                "renting" &&
                                                                "貸出中"}
                                                        </div>
                                                        <div>
                                                            {res.user.name} さん
                                                        </div>
                                                        <div>
                                                            {formattedDate}(
                                                            {dayOfWeek}){" "}
                                                            {startTime}〜
                                                            {endTime}
                                                        </div>
                                                        <div>
                                                            場所:{" "}
                                                            {
                                                                res.meeting_room
                                                                    ?.name
                                                            }
                                                        </div>

                                                        {/* 予約ごとの個別ステータス変更ボタン */}
                                                        <div className="mt-1 flex gap-2">
                                                            {res.pivot
                                                                .status ===
                                                                "reserved" && (
                                                                <button
                                                                    onClick={() => {
                                                                        if (window.confirm("この予約を貸出中に変更しますか？",)) {
                                                                            // res.pivot.id を渡すように設計変更
                                                                            updateStatus(res.pivot.id,"renting",);
                                                                        }
                                                                    }}
                                                                    className="text-xs bg-red-100 hover:bg-red-200 px-2 py-1 rounded"
                                                                >
                                                                    貸出開始
                                                                </button>
                                                            )}
                                                            {res.pivot
                                                                .status ===
                                                                "renting" && (
                                                                <button
                                                                    onClick={() => {
                                                                        if (window.confirm("この予約を返却完了にしますか？",)) {
                                                                            updateStatus(res.pivot.id,"returned",);
                                                                        }
                                                                    }}
                                                                    className="text-xs bg-green-100 hover:bg-green-200 px-2 py-1 rounded"
                                                                >
                                                                    返却完了
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="text-gray-400 text-sm">
                                            貸出待ち
                                        </div>
                                    )}
                                </td>
                                <td className="border p-2 text-center">
                                    <div className="flex justify-center flex-wrap gap-2">
                                        <Link
                                            href={`/admin/equipments/${eq.id}/maintenance`}
                                            className="text-xs bg-orange-100 hover:bg-orange-200 text-orange-800 px-2 py-1 rounded border border-orange-200"
                                        >
                                            メンテ設定
                                        </Link>
                                        <button
                                            onClick={() => handleEdit(eq)}
                                            className="text-blue-600 font-bold ml-2"
                                        >
                                            編集
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (
                                                    window.confirm(
                                                        "この備品を削除してもよろしいですか？",
                                                    )
                                                ) {
                                                    handleDelete(eq.id);
                                                }
                                            }}
                                            className="text-red-600 font-bold"
                                        >
                                            削除
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
