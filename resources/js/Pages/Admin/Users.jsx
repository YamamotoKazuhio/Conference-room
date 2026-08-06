import React, { useState } from 'react';
import { useForm, router, Link, Head } from '@inertiajs/react';

export default function Users({ users }) {
    const { data, setData, post, put, delete: destroy, reset, errors } = useForm({
        id: '',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        is_admin: false,
    });

    const [isEditing, setIsEditing] = useState(false);

    // 保存処理（新規作成または更新）
    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(`/admin/users/${data.id}`, { onSuccess: () => { reset(); setIsEditing(false); } });
        } else {
            post('/admin/users', { onSuccess: () => reset() });
        }
    };

    // 編集モードへの切り替え
    const editUser = (user) => {
        setData(user);
        setIsEditing(true);
    };

    // 削除処理
    const deleteUser = (id) => {
        if (confirm('本当に削除しますか？')) {
            destroy(`/admin/users/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto bg-gray-50 min-h-screen">
            <Head title="ユーザー管理" />
            <h1 className="text-2xl font-bold mb-6">ユーザー管理</h1>
            <Link 
                href="/admin/menu" 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </Link>

            {/* フォーム */}
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow mb-8 space-y-4">
                <h2 className="font-bold">{isEditing ? 'ユーザー編集' : '新規ユーザー登録'}</h2>
                <input className="w-full border p-2 rounded" placeholder="名前" value={data.name} onChange={e => setData('name', e.target.value)} />
                <input className="w-full border p-2 rounded" placeholder="メールアドレス" value={data.email} onChange={e => setData('email', e.target.value)} />
                {!isEditing && (
                    <>
                    <input 
                        type="password" 
                        className="w-full border p-2 rounded" 
                        placeholder="パスワード" 
                        value={data.password} 
                        onChange={e => setData('password', e.target.value)} 
                    />
                    <input 
                        type="password" 
                        className="w-full border p-2 rounded" 
                        placeholder="パスワード（確認）" 
                        value={data.password_confirmation} 
                        onChange={e => setData('password_confirmation', e.target.value)} 
                    />
                    {/* エラーメッセージ表示 */}
                    {errors.password && <div className="text-red-500 text-sm">{errors.password}</div>}
                    </>
                )}
                <label className="flex items-center">
                    <input type="checkbox" className="mr-2" checked={data.is_admin} onChange={e => setData('is_admin', e.target.checked)} />
                    管理者権限
                </label>
                <div className="flex gap-2">
                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">{isEditing ? '更新' : '登録'}</button>
                    {isEditing && <button type="button" onClick={() => { reset(); setIsEditing(false); }} className="bg-gray-400 text-white px-4 py-2 rounded">キャンセル</button>}
                </div>
            </form>

            {/* 一覧 */}
            <table className="w-full bg-white shadow rounded">
                <thead>
                    <tr className="border-b">
                        <th className="p-2">名前</th>
                        <th className="p-2">メール</th>
                        <th className="p-2">管理者</th>
                        <th className="p-2">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id} className="border-b text-center">
                            <td className="p-2">{user.name}</td>
                            <td className="p-2">{user.email}</td>
                            <td className="p-2">{user.is_admin ? 'はい' : 'いいえ'}</td>    
                            <td className="p-2">
                                <button onClick={() => editUser(user)} className="text-blue-600 mr-2">編集</button>
                                <button onClick={() => deleteUser(user.id)} className="text-red-600">削除</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}