import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';

export default function Login() {
    const [data, setData] = useState({ email: '', password: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        // ログイン処理をLaravelに送信する記述です
        router.post('/login', data);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
            <Head title="会議室予約 - ログイン" />
            
            <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
                <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
                    会議室予約システム - ログイン
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">メールアドレス</label>
                        <input 
                            type="email" 
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50 p-2"
                            value={data.email}
                            onChange={e => setData({ ...data, email: e.target.value })}
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700">パスワード</label>
                        <input 
                            type="password" 
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-gray-50 p-2"
                            value={data.password}
                            onChange={e => setData({ ...data, password: e.target.value })}
                            required
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-indigo-700 transition mt-2"
                    >
                        ログイン
                    </button>
                </form>
            </div>
        </div>
    );
}