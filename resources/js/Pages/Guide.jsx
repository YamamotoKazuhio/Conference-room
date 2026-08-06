import React from 'react';
import { router, Head } from '@inertiajs/react';

export default function Guide() {
    return (
        <div className="p-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
            <Head title="システム操作ガイド" />
            <button onClick={() => window.history.back()} className="text-indigo-600 mb-4 font-bold">← 戻る</button>
            <h1 className="text-3xl font-bold mb-8">システム操作ガイド</h1>
            
            <div className="bg-white p-6 rounded shadow space-y-6">
                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-3">1. 予約方法</h2>
                    <p className="text-gray-600">
                        ダッシュボードのカレンダーから、予約したい日付をクリックしてください。<br />
                        その日の会議室ごとの空き状況（タイムライン）が表示されます。<br />
                        予約したい時間帯の枠をクリックすると、予約登録画面が開きます。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-3">2. 備品の予約</h2>
                    <p className="text-gray-600">
                        会議室の予約登録画面にて、必要な備品を選択することができます。<br />
                        選択可能な備品は、現在その時間帯に空いているもののみが表示されます。<br />
                        備品を予約すると、その備品は「貸出予定」ステータスとなり、他の予約と重複することはありません。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-3">3. 予約の編集・削除</h2>
                    <p className="text-gray-600">
                        タイムライン上のすでに予約が入っている箇所をクリックすると、内容の確認ができます。<br />
                        ご自身の予約であれば、その画面から編集や削除を行うことが可能です。<br />
                        ※予約を削除すると、紐付いていた備品の予約も自動的に解除されます。<br />
                        他者の予定を削除するときには、管理者までご連絡ください。
                    </p>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-gray-800 border-b pb-2 mb-4">4. 注意事項</h2>
                    <p className="text-gray-700 leading-relaxed">
                        土日・祝日および管理者によって設定された「予約不可期間」は予約することができません。<br />
                        カレンダー上でグレーアウトしている日付は選択不可となっています。
                    </p>
                </section>
            </div>
        </div>
    );
}