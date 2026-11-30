import React from 'react';
import { useForm, Link, router, Head } from '@inertiajs/react';

export default function EquipmentMaintenance({ equipment, existingPeriods }) {
    const { data, setData, post, errors } = useForm({
        name: '', start_date: '', end_date: '', equipment_id: equipment.id
    });

    // サブディレクトリ環境を動的に判定するベースパス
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
        post('/admin/unavailable-periods', {
            onSuccess: () => {
                alert('メンテナンス期間を登録しました');
                router.get(`${currentSubdirBase}/admin/equipments`); // 保存後、確実にサブディレクトリを考慮した備品一覧へ飛ばす
            },
            onError: (errors) => {
                console.error(errors);
                alert('登録に失敗しました。入力内容を確認してください。');
            }
        });
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <Head title={`メンテナンス設定: ${equipment.inventory_number}`} />
            
            {/* サブディレクトリを考慮したリンク */}
            <a href={`${currentSubdirBase}/admin/equipments`} className="text-indigo-600 font-bold">
                ← 備品一覧へ戻る
            </a>
            
            <h1 className="text-2xl font-bold my-4">
                {equipment.type.name} ({equipment.inventory_number}) のメンテナンス設定
            </h1>

            <form onSubmit={submit} className="bg-white p-4 rounded shadow mb-8">
                <input className="border p-2 m-2" placeholder="理由" onChange={e => setData('name', e.target.value)} />
                {errors.name && <div className="text-red-500 text-sm ml-2">{errors.name}</div>}

                <input type="date" className="border p-2 m-2" onChange={e => setData('start_date', e.target.value)} />
                {errors.start_date && <div className="text-red-500 text-sm ml-2">{errors.start_date}</div>}

                <input type="date" className="border p-2 m-2" onChange={e => setData('end_date', e.target.value)} />
                {errors.end_date && <div className="text-red-500 text-sm ml-2">{errors.end_date}</div>}
                
                <button type="submit" className="bg-orange-600 text-white px-4 py-2 rounded">設定を保存</button>
            </form>
            
            {/* この備品の既存メンテナンス一覧を表示 */}
        </div>
    );
}