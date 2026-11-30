import React from 'react';
import { useForm, Link, router, Head } from '@inertiajs/react';

export default function UnavailablePeriods({ periods = [] }) {
    const { data, setData, post, reset } = useForm({
        name: '', 
        start_date: '', 
        end_date: ''
    });

    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    const submit = (e) => {
        e.preventDefault();
        // サブディレクトリを考慮したURLへ修正
        post(`${currentSubdirBase}/admin/unavailable-periods`, { onSuccess: () => reset() });
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <Head title="登録不可期間の設定" />
            <a href={`${currentSubdirBase}/admin/menu`} className="text-indigo-600 mb-4 block font-bold">← 管理者メニューへ戻る</a>
            <h1 className="text-2xl font-bold mb-6">登録不可期間の設定</h1>

            <form onSubmit={submit} className="bg-white p-4 rounded shadow mb-8 flex gap-4 items-end">
                <input placeholder="理由 (例: 夏期休暇)" className="border p-2 rounded flex-1" value={data.name} onChange={e => setData('name', e.target.value)} />
                <input type="date" className="border p-2 rounded" value={data.start_date} onChange={e => setData('start_date', e.target.value)} />
                <input type="date" className="border p-2 rounded" value={data.end_date} onChange={e => setData('end_date', e.target.value)} />
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">追加</button>
            </form>

            <table className="w-full bg-white shadow rounded">
                <thead>
                    <tr className="bg-gray-50 border-b">
                        <th className="p-2 text-left">理由</th>
                        <th className="p-2 text-left">期間</th>
                        <th className="p-2 text-left">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {periods.map(p => (
                        <tr key={p.id} className="border-b">
                            <td className="p-2">{p.name}</td>
                            <td className="p-2">{p.start_date} ～ {p.end_date}</td>
                            <td className="p-2">
                                {/* 削除ボタンもサブディレクトリを考慮したURLに修正 */}
                                <button onClick={() => router.delete(`${currentSubdirBase}/admin/unavailable-periods/${p.id}`)} className="text-red-500 hover:underline">削除</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}