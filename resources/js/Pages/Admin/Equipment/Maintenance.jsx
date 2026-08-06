// resources/js/Pages/Admin/Equipment/Maintenance.jsx
import React, { useState } from "react";
import { useForm, router, Head, Link } from "@inertiajs/react";

export default function Maintenance({ equipment, periods }) {
    // フォームの初期値（新規追加用）
    const { data, setData, post, put, reset, errors } = useForm({
        name: "",
        start_date: "",
        end_date: "",
        equipment_id: equipment.id,
    });

    const [editingId, setEditingId] = useState(null);

    // 登録処理
    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            put(`/admin/unavailable-periods/${editingId}`, {
                onSuccess: () => {
                    setEditingId(null);
                    reset();
                },
            });
        } else {
            post("/admin/unavailable-periods", {
                onSuccess: () => reset(),
            });
        }
    };

    // 編集モードへの切り替え
    const startEdit = (p) => {
        setEditingId(p.id);
        setData({
            name: p.name,
            start_date: p.start_date,
            end_date: p.end_date,
            equipment_id: equipment.id,
        });
    };

    // 削除処理
    const handleDelete = (id) => {
        if (confirm("このメンテナンス期間を削除しますか？")) {
            router.delete(`/admin/unavailable-periods/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <Head title={`${equipment.inventory_number}のメンテ設定`} />
            <h1 className="text-2xl font-bold mb-6">{equipment.inventory_number} のメンテナンス期間設定</h1>

            {/* 登録・編集フォーム */}
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow mb-6 flex gap-2 items-center">
                <input type="text" placeholder="メンテナンス名" className="border p-2 rounded flex-1" value={data.name} onChange={e => setData('name', e.target.value)} required />
                <input type="date" className="border p-2 rounded" value={data.start_date} onChange={e => setData('start_date', e.target.value)} required />
                <input type="date" className="border p-2 rounded" value={data.end_date} onChange={e => setData('end_date', e.target.value)} required />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">
                    {editingId ? "更新" : "追加"}
                </button>
                {editingId && <button type="button" onClick={() => {setEditingId(null); reset();}} className="text-gray-500">キャンセル</button>}
            </form>

            {/* 一覧 */}
            <div className="bg-white p-6 rounded shadow">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2">名称</th>
                            <th className="border p-2">期間</th>
                            <th className="border p-2">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {periods.map((p) => (
                            <tr key={p.id} className="text-center">
                                <td className="border p-2">{p.name}</td>
                                <td className="border p-2">{p.start_date} ～ {p.end_date}</td>
                                <td className="border p-2">
                                    <button onClick={() => startEdit(p)} className="text-blue-600 mr-4">編集</button>
                                    <button onClick={() => handleDelete(p.id)} className="text-red-600">削除</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Link href="/admin/equipments" className="mt-6 inline-block text-indigo-600">← 備品一覧へ戻る</Link>
        </div>
    );
}