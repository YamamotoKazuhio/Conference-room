import React from 'react';
import { Link, Head } from '@inertiajs/react'; 

export default function Welcome() {
    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
            <Head title="会議室予約-Top" />

            <h1 className="text-3xl font-bold text-gray-800 mb-6">会議室予約システム</h1>
            <Link 
                href="/login" 
                className="bg-indigo-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-indigo-700 transition"
            >
                ログイン画面へ
            </Link>
        </div>
    );
}