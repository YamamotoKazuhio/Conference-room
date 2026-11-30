import React, { useEffect } from "react";
import { useForm, router, Head, Link } from "@inertiajs/react";

function getTypeName(equipment) {
    return equipment?.type?.name ?? equipment?.equipment_type?.name ?? "-";
}

function getManufacturer(equipment) {
    return equipment?.manufacturer ?? equipment?.maker ?? "-";
}

function getSerialNumber(equipment) {
    return (
        equipment?.product_number ??
        equipment?.serial_number ??
        equipment?.model_number ??
        "-"
    );
}

function getProductName(equipment) {
    return (
        equipment?.product_name ??
        equipment?.model_name ??
        equipment?.name ??
        "-"
    );
}

function getRepairDetails(period) {
    return period?.repair_details ?? period?.name ?? "";
}

function getVendor(period) {
    return period?.vendor ?? period?.repair_vendor ?? "";
}

function getContact(period) {
    return period?.contact ?? period?.contact_info ?? "";
}

export default function Maintenance({ equipment, periods = [] }) {
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split("/").filter(Boolean);
        if (segments.length > 0 && segments[0] === "conference-room") {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    // 対象備品に現在登録されているメンテナンス・修理レコード（1件）
    const activePeriod = Array.isArray(periods) && periods.length > 0 ? periods[0] : null;

    const { data, setData, post, put, errors, processing, clearErrors } = useForm({
        equipment_id: equipment?.id ?? "",
        start_date: activePeriod?.start_date ? String(activePeriod.start_date).slice(0, 10) : "",
        end_date: activePeriod?.end_date ? String(activePeriod.end_date).slice(0, 10) : "",
        repair_details: activePeriod ? getRepairDetails(activePeriod) : "",
        vendor: activePeriod ? getVendor(activePeriod) : "",
        contact: activePeriod ? getContact(activePeriod) : "",
    });

    // 保存・更新・完了後に props が再取得された際もフォーム内容を同期
    useEffect(() => {
        clearErrors();
        setData({
            equipment_id: equipment?.id ?? "",
            start_date: activePeriod?.start_date ? String(activePeriod.start_date).slice(0, 10) : "",
            end_date: activePeriod?.end_date ? String(activePeriod.end_date).slice(0, 10) : "",
            repair_details: activePeriod ? getRepairDetails(activePeriod) : "",
            vendor: activePeriod ? getVendor(activePeriod) : "",
            contact: activePeriod ? getContact(activePeriod) : "",
        });
    }, [equipment?.id, activePeriod?.id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (activePeriod) {
            put(`${currentSubdirBase}/admin/unavailable-periods/${activePeriod.id}`, {
                preserveScroll: true,
            });
        } else {
            post(`${currentSubdirBase}/admin/unavailable-periods`, {
                preserveScroll: true,
            });
        }
    };

    const handleCompleteOrDelete = () => {
        if (!activePeriod) return;
        const label = `${getRepairDetails(activePeriod) || "メンテナンス"}（${activePeriod.start_date} ～ ${activePeriod.end_date}）`;
        if (window.confirm(`${label}\nこの修理を完了（削除）しますか？`)) {
            router.delete(`${currentSubdirBase}/admin/unavailable-periods/${activePeriod.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto bg-gray-50 min-h-screen space-y-6">
            <Head title={`${equipment?.inventory_number ?? "備品"} のメンテナンス・修理管理`} />

            {/* ヘッダー */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        メンテナンス・修理管理
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        対象備品の修理情報・メンテナンス期間の登録、更新、完了（削除）を行います。
                    </p>
                </div>
                <Link
                    href={`${currentSubdirBase}/admin/equipments`}
                    className="inline-block text-indigo-600 hover:text-indigo-800 font-semibold text-sm"
                >
                    ← 備品一覧へ戻る
                </Link>
            </div>

            {/* 1. 対象備品情報 */}
            <section className="bg-white p-5 rounded-lg shadow">
                <h2 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">
                    対象備品情報
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
                    <div className="bg-gray-50 p-3 rounded border">
                        <div className="text-xs text-gray-500 mb-1">種類</div>
                        <div className="font-semibold text-gray-900">{getTypeName(equipment)}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                        <div className="text-xs text-gray-500 mb-1">管理番号</div>
                        <div className="font-semibold text-gray-900">
                            {equipment?.inventory_number || "-"}
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                        <div className="text-xs text-gray-500 mb-1">メーカー</div>
                        <div className="font-semibold text-gray-900">
                            {getManufacturer(equipment)}
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                        <div className="text-xs text-gray-500 mb-1">製品番号(S/N)</div>
                        <div className="font-semibold text-gray-900">
                            {getSerialNumber(equipment)}
                        </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                        <div className="text-xs text-gray-500 mb-1">製品名</div>
                        <div className="font-semibold text-gray-900">
                            {getProductName(equipment)}
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. 修理情報 登録・編集・完了フォーム */}
            <section className="bg-white p-5 rounded-lg shadow">
                <div className="flex items-center justify-between border-b pb-2 mb-4">
                    <h2 className="text-base font-bold text-gray-800">
                        修理・メンテナンス情報
                    </h2>
                    <span
                        className={`text-xs px-2.5 py-1 rounded font-semibold ${
                            activePeriod
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-700"
                        }`}
                    >
                        {activePeriod ? "メンテ・修理中（登録済み）" : "未登録（利用可能）"}
                    </span>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label
                                htmlFor="repair-start-date"
                                className="block text-xs font-semibold text-gray-700 mb-1"
                            >
                                修理開始日 <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="repair-start-date"
                                type="date"
                                className="w-full border border-gray-300 p-2 rounded text-sm"
                                value={data.start_date}
                                onChange={(e) => setData("start_date", e.target.value)}
                                required
                            />
                            {errors.start_date && (
                                <p className="text-xs text-red-600 mt-1">{errors.start_date}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="repair-end-date"
                                className="block text-xs font-semibold text-gray-700 mb-1"
                            >
                                修理完了予定日 <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="repair-end-date"
                                type="date"
                                className="w-full border border-gray-300 p-2 rounded text-sm"
                                value={data.end_date}
                                onChange={(e) => setData("end_date", e.target.value)}
                                required
                            />
                            {errors.end_date && (
                                <p className="text-xs text-red-600 mt-1">{errors.end_date}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="repair-vendor"
                                className="block text-xs font-semibold text-gray-700 mb-1"
                            >
                                修理先
                            </label>
                            <input
                                id="repair-vendor"
                                type="text"
                                placeholder="例: メーカーサービスセンター"
                                className="w-full border border-gray-300 p-2 rounded text-sm"
                                value={data.vendor}
                                onChange={(e) => setData("vendor", e.target.value)}
                            />
                            {errors.vendor && (
                                <p className="text-xs text-red-600 mt-1">{errors.vendor}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="repair-contact"
                                className="block text-xs font-semibold text-gray-700 mb-1"
                            >
                                連絡先
                            </label>
                            <input
                                id="repair-contact"
                                type="text"
                                placeholder="例: 03-xxxx-xxxx / 担当窓口"
                                className="w-full border border-gray-300 p-2 rounded text-sm"
                                value={data.contact}
                                onChange={(e) => setData("contact", e.target.value)}
                            />
                            {errors.contact && (
                                <p className="text-xs text-red-600 mt-1">{errors.contact}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="repair-details"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            修理内容 <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="repair-details"
                            rows={3}
                            placeholder="故障症状や修理作業内容を入力してください"
                            className="w-full border border-gray-300 p-2 rounded text-sm"
                            value={data.repair_details}
                            onChange={(e) => setData("repair_details", e.target.value)}
                            required
                        />
                        {errors.repair_details && (
                            <p className="text-xs text-red-600 mt-1">{errors.repair_details}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
                        {activePeriod ? (
                            <button
                                type="button"
                                onClick={handleCompleteOrDelete}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded"
                            >
                                修理完了（削除）
                            </button>
                        ) : (
                            <div />
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2 rounded ml-auto"
                        >
                            {activePeriod ? "内容を更新する" : "登録する"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}