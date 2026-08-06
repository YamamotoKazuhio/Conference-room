import React, { useState } from 'react';
import { useForm, Link, Head } from '@inertiajs/react';

export default function Rooms({ rooms }) {
    const { data, setData, post, put, delete: destroy, reset } = useForm({
        id: '',
        name: '',
        capacity: '',
    });

    const [isEditing, setIsEditing] = useState(false);

    // 保存処理
    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(`/admin/rooms/${data.id}`, { onSuccess: () => { reset(); setIsEditing(false); } });
        } else {
            post('/admin/rooms', { onSuccess: () => reset() });
        }
    };

    // 編集モード
    const editRoom = (room) => {
        setData(room);
        setIsEditing(true);
    };

    // 削除処理
    const deleteRoom = (id) => {
        if (confirm('この会議室を削除しますか？')) {
            destroy(`/admin/rooms/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto bg-gray-50 min-h-screen">
            <Head title="会議室管理" />
            <h1 className="text-2xl font-bold mb-6">会議室管理</h1>
            <Link 
                href="/admin/menu" 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </Link>
            {/* フォーム */}
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow mb-8 space-y-4">
                <h2 className="font-bold">{isEditing ? '会議室情報の編集' : '新規会議室追加'}</h2>
                <input 
                    className="w-full border p-2 rounded" 
                    placeholder="会議室名" 
                    value={data.name} 
                    onChange={e => setData('name', e.target.value)} 
                />
                <input 
                    type="number"
                    className="w-full border p-2 rounded" 
                    placeholder="収容人数" 
                    value={data.capacity} 
                    onChange={e => setData('capacity', e.target.value === '' ? '' : parseInt(e.target.value))}
                />
                <div className="flex gap-2">
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">
                        {isEditing ? '更新' : '追加'}
                    </button>
                    {isEditing && (
                        <button type="button" onClick={() => { reset(); setIsEditing(false); }} className="bg-gray-400 text-white px-4 py-2 rounded">
                            キャンセル
                        </button>
                    )}
                </div>
            </form>

            {/* 一覧 */}
            <table className="w-full bg-white shadow rounded">
                <thead>
                    <tr className="border-b">
                        <th className="p-2">会議室名</th>
                        <th className="p-2">収容人数</th>
                        <th className="p-2">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.map(room => (
                        <tr key={room.id} className="border-b text-center">
                            <td className="p-2">{room.name}</td>
                            <td className="p-2">{room.capacity} 人</td>
                            <td className="p-2">
                                <button onClick={() => editRoom(room)} className="text-blue-600 mr-2">編集</button>
                                <button onClick={() => deleteRoom(room.id)} className="text-red-600">削除</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}