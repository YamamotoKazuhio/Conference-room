import React from 'react';
import { Link, Head, usePage } from '@inertiajs/react';

export default function AdminGuide() {
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    return (
        <div className="p-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
            <Head title="管理者用操作ガイド" />
            <h1 className="text-3xl font-bold mb-8 text-indigo-900">管理者用操作ガイド</h1>
            <a 
                href={`${currentSubdirBase}/admin/menu`} 
                className="inline-block mb-4 text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← 管理者メニューに戻る
            </a>
            
            <div className="bg-white p-8 rounded-lg shadow-md space-y-8">
                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">1. ユーザー管理</h2>
                    <p className="text-gray-700 leading-relaxed">
                        ユーザーの新規登録、編集、削除を行います。<br />
                        各ユーザーの権限設定が適切か確認してください。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">2. 会議室管理</h2>
                    <p className="text-gray-700 leading-relaxed">
                        利用可能な会議室の追加や、情報の更新を行います。<br />
                        予約の対象となる会議室が増減した際は、こちらから設定してください。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">3. 備品管理・貸出状況</h2>
                    <p className="text-gray-700 leading-relaxed">
                        備品情報の登録・編集に加え、リアルタイムな貸出管理を行います。<br />
                        ユーザーが予約した備品に対し、以下の操作が可能です。<br />
                        ・<strong>貸出開始:</strong> 予約された備品の貸出ステータスを「貸出中」に変更します。<br />
                        ・<strong>返却完了:</strong> 貸出中の備品を「貸出待ち（返却済）」に戻します。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">4. 登録不可期間の設定</h2>
                    <p className="text-gray-700 leading-relaxed">
                        施設メンテナンスや休暇などで予約を受け付けない期間を指定します。<br />
                        設定した期間は、一般ユーザーのカレンダー上で「予約不可」として表示されます。
                    </p>
                </section>
            </div>
        </div>
    );
}