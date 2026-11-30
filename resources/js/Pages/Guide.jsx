import React from 'react';
import { Head } from '@inertiajs/react';

export default function Guide() {
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    return (
        <div className="p-6 max-w-5xl mx-auto bg-gray-50 min-h-screen text-gray-800 space-y-6">
            <Head title="システム操作ガイド" />

            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">システム操作ガイド</h1>
                    <p className="text-sm text-gray-600 mt-1">
                        会議室予約システムの予約手順、閲覧権限ルール、および管理者機能の使い方を案内します。
                    </p>
                </div>
                <a
                    href={`${currentSubdirBase}/dashboard`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded shadow"
                >
                    ← カレンダーに戻る
                </a>
            </div>

            {/* 1. 基本操作と画面構成 */}
            <section className="bg-white p-6 rounded-lg shadow space-y-3">
                <h2 className="text-lg font-bold text-indigo-700 border-b pb-2">
                    1. 基本操作と画面構成
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">
                    <li>
                        <strong>社内ポータル連携:</strong> ユーザー情報や認証は社内ポータル側のデータベースと連携して動作します。
                    </li>
                    <li>
                        <strong>月間カレンダー（ダッシュボード）:</strong> 日ごとの予約状況を確認できます。対象の日付をクリックすると、その日のタイムライン予約画面へ移動します。
                    </li>
                    <li>
                        <strong>週間表示:</strong> 週単位での空き状況や予約の流れを確認できます。
                    </li>
                </ul>
            </section>

            {/* 2. タイムライン予約画面の使い方 */}
            <section className="bg-white p-6 rounded-lg shadow space-y-3">
                <h2 className="text-lg font-bold text-indigo-700 border-b pb-2">
                    2. タイムライン予約画面（日別予約）の使い方
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                    タイムライン画面では、各会議室行が左から{' '}
                    <strong>「セキュリティレベル」「エリア」「部署」「会議室名」「収容人数」</strong>{' '}
                    の順に並び、<br />右側に <strong>「9:00」〜「17:00」</strong> の時間枠が表示されます。
                </p>
                <ol className="list-decimal pl-5 space-y-2 text-sm leading-relaxed">
                    <li>
                        <strong>会議室の絞り込み:</strong> 画面上部の「セキュリティレベル」「部署」プルダウンから条件を選択すると、該当する会議室行のみが表示されます。<br />
			「条件クリア」で全件表示に戻ります。
                    </li>
                    <li>
                        <strong>新規予約の作成:</strong> 予約可能な会議室行の希望時間帯をクリックすると予約モーダルが開きます。<br />
			件名・開始時刻・終了時刻・必要な備品を入力して保存してください。
                    </li>
                    <li>
                        <strong>予約の確認・変更・削除:</strong> タイムライン上に表示されている予約バーをクリックすると内容の確認や変更・削除が行えます<br />
			（過去日の予約作成・変更・移動は制限されます）。
                    </li>
                </ol>
            </section>

            {/* 3. 予約権限ルール */}
            <section className="bg-white p-6 rounded-lg shadow space-y-3">
                <h2 className="text-lg font-bold text-indigo-700 border-b pb-2">
                    3. 会議室の予約権限ルール
                </h2>
                <p className="text-sm text-gray-700">
                    ログインユーザーの管理者区分・所属部署・職域区分に応じて、予約できる会議室が制御されます。
                </p>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-gray-100 border-b text-left">
                                <th className="p-2.5 border">ユーザー区分</th>
                                <th className="p-2.5 border">予約可能な会議室</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b">
                                <td className="p-2.5 border font-medium">管理者</td>
                                <td className="p-2.5 border">すべての会議室を予約可能</td>
                            </tr>
                            <tr className="border-b">
                                <td className="p-2.5 border font-medium">
                                    一般ユーザー／所属：総務部
                                </td>
                                <td className="p-2.5 border">
                                    セキュリティレベルが「A」の会議室、または「総務部」に紐づく会議室
                                </td>
                            </tr>
                            <tr className="border-b">
                                <td className="p-2.5 border font-medium">
                                    一般ユーザー／総務部以外（B級職 / K級職）
                                </td>
                                <td className="p-2.5 border">
                                    セキュリティレベルが「A」または「D」の会議室、あるいは自部署に紐づく会議室
                                </td>
                            </tr>
                            <tr>
                                <td className="p-2.5 border font-medium">
                                    一般ユーザー／総務部以外（一般職）
                                </td>
                                <td className="p-2.5 border">
                                    セキュリティレベルが「A」の会議室、または自部署に紐づく会議室
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 4. 管理者機能 */}
            <section className="bg-white p-6 rounded-lg shadow space-y-3">
                <h2 className="text-lg font-bold text-indigo-700 border-b pb-2">
                    4. 管理者機能の操作方法
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">
                    <li>
                        <strong>会議室管理（/admin/rooms）:</strong>{' '}
                        「+ 新規会議室追加」または各行の「編集」からモーダルを開き、<br />「セキュリティレベル」「エリア」「部署」「会議室名」「収容人数」を設定できます。<br />エリアや部署が異なる同名の会議室（例：「会議室１」）も登録でき、上部プルダウンで絞り込み検索が可能です。
                    </li>
                    <li>
                        <strong>ユーザー管理（/admin/users）:</strong>{' '}
                        「+ 新規ユーザー登録」からモーダルでユーザーを登録できます。<br />一覧は1ページあたり10件表示され、「部署」「職域」「社員番号」「氏名」での検索およびページ送り（&lt; / 1 / 2 / &gt;）に対応しています。
                    </li>
                </ul>
            </section>
        </div>
    );
}