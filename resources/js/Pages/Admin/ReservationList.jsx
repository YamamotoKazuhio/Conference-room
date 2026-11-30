import React, { useState } from 'react';
import { router, Link, usePage, Head } from '@inertiajs/react';
import ReservationModal from "../Dashboard/ReservationModal";

export default function ReservationList({ reservations, rooms }) {
    const { auth } = usePage().props;
    const [formData, setFormData] = useState({});
    const [showModal, setShowModal] = useState(false);
    
    // サブディレクトリ環境を動的に判定するベースパス
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    const isAdmin = auth?.user?.role === 'admin' || auth?.user?.is_admin === 1 || auth?.user?.is_admin === true;

    const handleEdit = (res) => {
        setFormData({
            ...res,
            // 時間のフォーマットを確実に H:i (例: 09:00) に整形
            start_time: res.start_time ? res.start_time.substring(0, 5) : '',
            end_time: res.end_time ? res.end_time.substring(0, 5) : '',
            equipment_ids: res.equipments ? res.equipments.map(e => e.id) : []
        });
        setShowModal(true);
    };

    // 保存処理（時間データを H:i 形式に整形して送信）
    const handleSave = (e) => {
        e.preventDefault();
        const isEditing = !!formData.id;
        const url = isEditing 
            ? `${currentSubdirBase}/reservations/${formData.id}` 
            : `${currentSubdirBase}/reservations`;
        
        const method = isEditing ? 'put' : 'post';

        // 送信データの時間を確実に H:i 形式（5文字）にする
        const payload = {
            ...formData,
            start_time: formData.start_time ? formData.start_time.substring(0, 5) : '',
            end_time: formData.end_time ? formData.end_time.substring(0, 5) : '',
        };

        router[method](url, payload, { 
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setShowModal(false);
                setFormData({});
            },
            onError: (errors) => {
                console.error("保存エラー:", errors);
                alert("保存に失敗しました。入力内容を確認してください。");
            }
        });
    };

    // 削除処理
    const handleDelete = () => {
        if (confirm('この予約を削除してもよろしいですか？')) {
            router.delete(`${currentSubdirBase}/reservations/${formData.id}`, { 
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setShowModal(false);
                    setFormData({});
                },
                onError: (errors) => {
                    console.error("削除エラー:", errors);
                    alert("削除に失敗しました。");
                }
            });
        }
    };

    return (
        <div className="p-6">
            <Head title="全予約状況一覧" />
            <h1 className="text-2xl font-bold mb-6">全予約状況一覧</h1>
            <a 
                href={`${currentSubdirBase}/admin/menu`} 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </a>
            <table className="w-full bg-white shadow rounded">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="p-3 text-left">日付</th>
                        <th className="p-3 text-left">ユーザー</th>
                        <th className="p-3 text-left">会議室</th>
                        <th className="p-3 text-left">タイトル</th>
                        <th className="p-3 text-center">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {reservations.map(res => (
                        <tr key={res.id} className="border-t">
                            <td className="p-3">{res.date}</td>
                            <td className="p-3">{res.user?.name}</td>
                            <td className="p-3">{res.meeting_room?.name}</td>
                            <td className="p-3">{res.title}</td>
                            <td className="p-3 text-center">
                                <button onClick={() => handleEdit(res)} className="text-indigo-600 hover:underline font-bold">編集&削除</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {showModal && (
                <ReservationModal 
                    formData={formData}
                    setFormData={setFormData}
                    rooms={rooms}
                    handleSave={handleSave}
                    handleDelete={handleDelete}
                    setShowModal={setShowModal}
                    isAdmin={isAdmin}
                    authUserId={auth?.user?.id}
                    reservations={reservations}
                />
            )}
        </div>
    );
}