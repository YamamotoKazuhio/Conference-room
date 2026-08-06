import React, { useState } from 'react';
import { router, Link, usePage, Head } from '@inertiajs/react';
import ReservationModal from "../Dashboard/ReservationModal";

export default function ReservationList({ reservations, rooms }) {
    const { auth } = usePage().props;
    const [formData, setFormData] = useState({});
    const [showModal, setShowModal] = useState(false);
    
    // 管理者権限の判定
    const isAdmin = auth?.user?.role === 'admin' || auth?.user?.is_admin === 1 || auth?.user?.is_admin === true;

    const handleEdit = (res) => {
        setFormData(res);
        setShowModal(true);
    };

    // 保存処理
    const handleSave = (e) => {
        e.preventDefault();
        router.put(`/reservations/${formData.id}`, formData, { 
            onSuccess: () => setShowModal(false) 
        });
    };

    // 削除処理
    const handleDelete = () => {
        if (confirm('この予約を削除してもよろしいですか？')) {
            router.delete(`/reservations/${formData.id}`, { 
                onSuccess: () => setShowModal(false) 
            });
        }
    };

    return (
        <div className="p-6">
            <Head title="全予約一覧" />
            <h1 className="text-2xl font-bold mb-6">全予約一覧</h1>
            <Link 
                href="/admin/menu" 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </Link>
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