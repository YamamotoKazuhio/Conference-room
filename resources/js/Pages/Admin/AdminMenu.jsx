import React from 'react';
import { router, Link, Head } from '@inertiajs/react';

export default function AdminMenu({ auth }) {
    return (
        <div className="p-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
            <Head title="管理者メニュー" />
            <Link 
                href="/dashboard" 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← カレンダーに戻る
            </Link>
            <h1 className="text-3xl font-bold mb-8 text-gray-800">管理者メニュー</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <a href="/admin/users" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500">
                    <h2 className="text-xl font-bold mb-2">ユーザー管理</h2>
                    <p className="text-gray-600">ユーザーの登録・編集・削除を行います。</p>
                </a>
                <a href="/admin/rooms" className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500">
                    <h2 className="text-xl font-bold mb-2">会議室管理</h2>
                    <p className="text-gray-600">会議室情報の登録・編集を行います。</p>
                </a>
                <a
                    href="/admin/unavailable-periods"
                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500"
                >
                    <h2 className="text-xl font-bold mb-2">登録不可期間の設定</h2>
                    <p className="text-gray-600">予約を停止する期間を設定します。</p>
                </a>
                 <a
                    href="/admin/reservations"
                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500"
                >
                    <h2 className="text-xl font-bold mb-2">予約状況一覧</h2>
                    <p className="text-gray-600">全ユーザーが登録した予約内容を確認できます。</p>
                </a>
                <a
                    href="/admin/equipments"
                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500"
                >
                    <h2 className="text-xl font-bold mb-2">備品管理</h2>
                    <p className="text-gray-600">備品の登録・編集・削除ができます。</p>
                </a>
                <a
                    href="/admin/guide"
                    className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-center border-t-4 border-indigo-500"
                >
                    <h2 className="text-xl font-bold mb-2">管理者用操作ガイド</h2>
                    <p className="text-gray-600">管理画面の操作方法を確認します。</p>
                </a>
              </div>
        </div>
    );
}