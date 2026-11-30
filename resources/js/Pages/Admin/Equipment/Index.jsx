import React, { useState, useMemo, useEffect } from "react";
import { router, useForm, Link, Head } from "@inertiajs/react";

const INITIAL_EQUIP_DATA = {
    id: "",
    equipment_type_id: "",
    inventory_number: "",
    manufacturer: "",
    product_number: "",
    product_name: "",
    is_active: true,
};

const ITEMS_PER_PAGE = 10;

function getManufacturer(eq) {
    return eq?.manufacturer ?? eq?.maker ?? "";
}

function getProductNumber(eq) {
    return eq?.product_number ?? eq?.model_number ?? eq?.serial_number ?? "";
}

function getProductName(eq) {
    return eq?.product_name ?? eq?.model_name ?? eq?.name ?? "";
}

/**
 * ページ番号リストを生成（前後に省略記号 `...` を付与）
 */
function buildPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
        pages.push("ellipsis-left");
    }

    for (let p = start; p <= end; p++) {
        pages.push(p);
    }

    if (end < totalPages - 1) {
        pages.push("ellipsis-right");
    }

    pages.push(totalPages);
    return pages;
}

export default function EquipmentIndex({ equipments = [], types = [] }) {
    // サブディレクトリ（/conference-room）を動的に判定するベースURL
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split("/").filter(Boolean);
        if (segments.length > 0 && segments[0] === "conference-room") {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    // 検索条件ステート
    const [filters, setFilters] = useState({
        type_id: "",
        inventory_number: "",
        manufacturer: "",
        product_number: "",
        product_name: "",
    });

    // ページネーションステート
    const [currentPage, setCurrentPage] = useState(1);

    // 種類追加用フォーム
    const {
        data: typeData,
        setData: setTypeData,
        post: postType,
        reset: resetType,
        clearErrors: clearTypeErrors,
        errors: typeErrors,
        processing: typeProcessing,
    } = useForm({ name: "" });

    // 備品個体用フォーム
    const {
        data: equipData,
        setData: setEquipData,
        post: postEquip,
        put: putEquip,
        reset: resetEquip,
        clearErrors: clearEquipErrors,
        errors: equipErrors,
        processing: equipProcessing,
    } = useForm(INITIAL_EQUIP_DATA);

    const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
    const [isEquipModalOpen, setIsEquipModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // 検索条件によるフィルタリング
    const filteredEquipments = useMemo(() => {
        const invQuery = filters.inventory_number.trim().toLowerCase();
        const mfgQuery = filters.manufacturer.trim().toLowerCase();
        const prodNumQuery = filters.product_number.trim().toLowerCase();
        const prodNameQuery = filters.product_name.trim().toLowerCase();

        return equipments.filter((eq) => {
            if (
                filters.type_id &&
                String(eq.equipment_type_id ?? eq.type?.id ?? "") !== String(filters.type_id)
            ) {
                return false;
            }
            if (
                invQuery &&
                !String(eq.inventory_number ?? "").toLowerCase().includes(invQuery)
            ) {
                return false;
            }
            if (
                mfgQuery &&
                !String(getManufacturer(eq)).toLowerCase().includes(mfgQuery)
            ) {
                return false;
            }
            if (
                prodNumQuery &&
                !String(getProductNumber(eq)).toLowerCase().includes(prodNumQuery)
            ) {
                return false;
            }
            if (
                prodNameQuery &&
                !String(getProductName(eq)).toLowerCase().includes(prodNameQuery)
            ) {
                return false;
            }
            return true;
        });
    }, [equipments, filters]);

    const totalPages = Math.max(1, Math.ceil(filteredEquipments.length / ITEMS_PER_PAGE));

    // フィルタ変更時やデータ件数減少時に現在ページを妥当な範囲へ補正
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedEquipments = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredEquipments.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredEquipments, currentPage]);

    const pageNumbers = useMemo(
        () => buildPageNumbers(currentPage, totalPages),
        [currentPage, totalPages],
    );

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        setCurrentPage(1);
    };

    const handleResetFilters = () => {
        setFilters({
            type_id: "",
            inventory_number: "",
            manufacturer: "",
            product_number: "",
            product_name: "",
        });
        setCurrentPage(1);
    };

    // 備品種別モーダル制御
    const openTypeModal = () => {
        clearTypeErrors();
        resetType();
        setTypeData("name", "");
        setIsTypeModalOpen(true);
    };

    const closeTypeModal = () => {
        setIsTypeModalOpen(false);
        clearTypeErrors();
        resetType();
        setTypeData("name", "");
    };

    const handleAddType = (e) => {
        e.preventDefault();
        postType(`${currentSubdirBase}/admin/equipment-types`, {
            preserveScroll: true,
            onSuccess: () => closeTypeModal(),
        });
    };

    // 個体（管理番号）モーダル制御
    const openCreateEquipModal = () => {
        clearEquipErrors();
        resetEquip();
        setEquipData({
            ...INITIAL_EQUIP_DATA,
            equipment_type_id: filters.type_id
                ? String(filters.type_id)
                : types[0]?.id
                  ? String(types[0].id)
                  : "",
        });
        setIsEditing(false);
        setIsEquipModalOpen(true);
    };

    const handleEdit = (eq) => {
        clearEquipErrors();
        setEquipData({
            id: eq.id,
            equipment_type_id: eq.equipment_type_id ? String(eq.equipment_type_id) : "",
            inventory_number: eq.inventory_number ?? "",
            manufacturer: getManufacturer(eq),
            product_number: getProductNumber(eq),
            product_name: getProductName(eq),
            is_active: Boolean(eq.is_active),
        });
        setIsEditing(true);
        setIsEquipModalOpen(true);
    };

    const closeEquipModal = () => {
        setIsEquipModalOpen(false);
        setIsEditing(false);
        clearEquipErrors();
        resetEquip();
        setEquipData(INITIAL_EQUIP_DATA);
    };

    const handleSubmitEquip = (e) => {
        e.preventDefault();
        if (isEditing) {
            putEquip(`${currentSubdirBase}/admin/equipments/${equipData.id}`, {
                preserveScroll: true,
                onSuccess: () => closeEquipModal(),
            });
        } else {
            postEquip(`${currentSubdirBase}/admin/equipments`, {
                preserveScroll: true,
                onSuccess: () => closeEquipModal(),
            });
        }
    };

    const updateStatus = (pivotId, newStatus) => {
        router.put(
            `${currentSubdirBase}/admin/reservation-equipments/${pivotId}/status`,
            { status: newStatus },
            {
                preserveScroll: true,
                onSuccess: () => {
                    console.log("ステータスを更新しました");
                },
                onError: (errors) => {
                    console.error(errors);
                    alert("ステータスの更新に失敗しました");
                },
            },
        );
    };

    const handleDelete = (id) => {
        router.delete(`${currentSubdirBase}/admin/equipments/${id}`, {
            preserveScroll: true,
        });
    };

    const startRecordNum =
        filteredEquipments.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endRecordNum = Math.min(currentPage * ITEMS_PER_PAGE, filteredEquipments.length);

    return (
        <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            <Head title="備品管理" />

            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold mb-2">備品管理</h1>
                    <Link
                        href={`${currentSubdirBase}/admin/menu`}
                        className="inline-block text-indigo-600 hover:text-indigo-800 font-bold"
                    >
                        ← 管理者メニューに戻る
                    </Link>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={openTypeModal}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded shadow"
                    >
                        + 備品種別の追加
                    </button>
                    <button
                        type="button"
                        onClick={openCreateEquipModal}
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded shadow"
                    >
                        + 個体（管理番号）の登録
                    </button>
                </div>
            </div>

            {/* 検索・絞り込みエリア */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div>
                        <label
                            htmlFor="search-type"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            種類
                        </label>
                        <select
                            id="search-type"
                            value={filters.type_id}
                            onChange={(e) => handleFilterChange("type_id", e.target.value)}
                            className="border p-2 rounded w-full text-sm bg-white"
                        >
                            <option value="">すべての種類</option>
                            {types.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="search-inventory-number"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            管理番号
                        </label>
                        <input
                            id="search-inventory-number"
                            type="text"
                            value={filters.inventory_number}
                            onChange={(e) =>
                                handleFilterChange("inventory_number", e.target.value)
                            }
                            placeholder="例: PJ-001"
                            className="border p-2 rounded w-full text-sm"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-manufacturer"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            メーカー
                        </label>
                        <input
                            id="search-manufacturer"
                            type="text"
                            value={filters.manufacturer}
                            onChange={(e) =>
                                handleFilterChange("manufacturer", e.target.value)
                            }
                            placeholder="例: EPSON"
                            className="border p-2 rounded w-full text-sm"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-product-number"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            製品番号(S/N)
                        </label>
                        <input
                            id="search-product-number"
                            type="text"
                            value={filters.product_number}
                            onChange={(e) =>
                                handleFilterChange("product_number", e.target.value)
                            }
                            placeholder="例: EB-W06"
                            className="border p-2 rounded w-full text-sm"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-product-name"
                            className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                            製品名
                        </label>
                        <input
                            id="search-product-name"
                            type="text"
                            value={filters.product_name}
                            onChange={(e) =>
                                handleFilterChange("product_name", e.target.value)
                            }
                            placeholder="例: プロジェクター"
                            className="border p-2 rounded w-full text-sm"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t text-sm text-gray-600">
                    <div>
                        {filteredEquipments.length} 件中 {startRecordNum} 〜 {endRecordNum} 件を表示（1ページ最大 {ITEMS_PER_PAGE} 件）
                    </div>
                    <button
                        type="button"
                        onClick={handleResetFilters}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded border"
                    >
                        検索条件をクリア
                    </button>
                </div>
            </div>

            {/* 一覧表示 */}
            <div className="bg-white p-6 rounded shadow overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2 whitespace-nowrap">種類</th>
                            <th className="border p-2 whitespace-nowrap">管理番号</th>
                            <th className="border p-2 whitespace-nowrap">メーカー</th>
                            <th className="border p-2 whitespace-nowrap">製品番号(S/N)</th>
                            <th className="border p-2 whitespace-nowrap">製品名</th>
                            <th className="border p-2 whitespace-nowrap">状態</th>
                            <th className="border p-2 whitespace-nowrap">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedEquipments.length > 0 ? (
                            paginatedEquipments.map((eq) => {
                                const manufacturer = getManufacturer(eq);
                                const productNumber = getProductNumber(eq);
                                const productName = getProductName(eq);

                                return (
                                    <tr key={eq.id}>
                                        <td className="border p-2 whitespace-nowrap">
                                            {eq.type?.name ?? "-"}
                                        </td>
                                        <td className="border p-2 whitespace-nowrap">
                                            {eq.inventory_number || "-"}
                                        </td>
                                        <td className="border p-2">{manufacturer || "-"}</td>
                                        <td className="border p-2">{productNumber || "-"}</td>
                                        <td className="border p-2">{productName || "-"}</td>
                                        <td className="border p-2">
                                            {/* メンテナンス情報の表示 */}
                                            {eq.unavailable_periods &&
                                                eq.unavailable_periods.length > 0 && (
                                                    <div className="mt-1 p-1 bg-red-50 text-red-700 text-xs rounded border border-red-200 mb-2">
                                                        <strong>メンテ中:</strong>
                                                        <br />
                                                        {eq.unavailable_periods
                                                            .map((p) => `${p.start_date}~${p.end_date}`)
                                                            .join(", ")}
                                                    </div>
                                                )}

                                            {/* 予約情報 */}
                                            {eq.reservations && eq.reservations.length > 0 ? (
                                                <div className="text-xs text-gray-600 mt-1 bg-gray-50 p-1 rounded">
                                                    {eq.reservations.map((res) => {
                                                        const dateObj = new Date(res.date);
                                                        const dayOfWeek = [
                                                            "日",
                                                            "月",
                                                            "火",
                                                            "水",
                                                            "木",
                                                            "金",
                                                            "土",
                                                        ][dateObj.getDay()];
                                                        const formattedDate = `${dateObj.getFullYear()}/${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
                                                        const startTime = (
                                                            res.start_time || ""
                                                        ).substring(0, 5);
                                                        const endTime = (
                                                            res.end_time || ""
                                                        ).substring(0, 5);

                                                        return (
                                                            <div
                                                                key={res.id}
                                                                className="mb-2 p-1 border-b last:border-0 last:mb-0"
                                                            >
                                                                <div className="font-bold text-blue-800">
                                                                    {res.pivot?.status ===
                                                                        "reserved" && "貸出予定"}
                                                                    {res.pivot?.status ===
                                                                        "renting" && "貸出中"}
                                                                </div>
                                                                <div>{res.user?.name} さん</div>
                                                                <div>
                                                                    {formattedDate}({dayOfWeek}){" "}
                                                                    {startTime}〜{endTime}
                                                                </div>
                                                                <div>
                                                                    場所: {res.meeting_room?.name}
                                                                </div>

                                                                <div className="mt-1 flex gap-2">
                                                                    {res.pivot?.status ===
                                                                        "reserved" && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                if (
                                                                                    window.confirm(
                                                                                        "この予約を貸出中に変更しますか？",
                                                                                    )
                                                                                ) {
                                                                                    updateStatus(
                                                                                        res.pivot.id,
                                                                                        "renting",
                                                                                    );
                                                                                }
                                                                            }}
                                                                            className="text-xs bg-red-100 hover:bg-red-200 px-2 py-1 rounded"
                                                                        >
                                                                            貸出開始
                                                                        </button>
                                                                    )}
                                                                    {res.pivot?.status ===
                                                                        "renting" && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                if (
                                                                                    window.confirm(
                                                                                        "この予約を返却完了にしますか？",
                                                                                    )
                                                                                ) {
                                                                                    updateStatus(
                                                                                        res.pivot.id,
                                                                                        "returned",
                                                                                    );
                                                                                }
                                                                            }}
                                                                            className="text-xs bg-green-100 hover:bg-green-200 px-2 py-1 rounded"
                                                                        >
                                                                            返却完了
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div className="text-gray-400 text-sm">貸出待ち</div>
                                            )}
                                        </td>
                                        <td className="border p-2 text-center whitespace-nowrap">
                                            <div className="flex justify-center flex-wrap gap-2">
                                                <Link
                                                    href={`${currentSubdirBase}/admin/equipments/${eq.id}/maintenance`}
                                                    className="text-xs bg-orange-100 hover:bg-orange-200 text-orange-800 px-2 py-1 rounded border border-orange-200"
                                                >
                                                    メンテ設定
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(eq)}
                                                    className="text-blue-600 hover:underline font-bold"
                                                >
                                                    編集
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (
                                                            window.confirm(
                                                                "この備品を削除してもよろしいですか？",
                                                            )
                                                        ) {
                                                            handleDelete(eq.id);
                                                        }
                                                    }}
                                                    className="text-red-600 hover:underline font-bold"
                                                >
                                                    削除
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={7} className="border p-6 text-center text-gray-500">
                                    条件に一致する備品が見つかりませんでした。
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* ページネーションコントロール（[<] [1] [2] [3] ... [>]） */}
                {filteredEquipments.length > 0 && (
                    <div className="mt-5 flex items-center justify-center gap-1 select-none">
                        <button
                            type="button"
                            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage <= 1}
                            aria-label="前のページ"
                            className="px-3 py-1.5 rounded border text-sm font-medium bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &lt;
                        </button>

                        {pageNumbers.map((item) => {
                            if (typeof item !== "number") {
                                return (
                                    <span
                                        key={item}
                                        className="px-2 py-1.5 text-sm text-gray-500"
                                    >
                                        …
                                    </span>
                                );
                            }

                            const isActive = item === currentPage;
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setCurrentPage(item)}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`px-3 py-1.5 rounded border text-sm font-medium ${
                                        isActive
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-white text-gray-700 hover:bg-gray-100"
                                    }`}
                                >
                                    {item}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() =>
                                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                            }
                            disabled={currentPage >= totalPages}
                            aria-label="次のページ"
                            className="px-3 py-1.5 rounded border text-sm font-medium bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &gt;
                        </button>
                    </div>
                )}
            </div>

            {/* 備品種別の追加モーダル */}
            {isTypeModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeTypeModal}
                >
                    <div
                        className="bg-white w-full max-w-md rounded-lg shadow-xl p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">備品種別の追加</h2>
                            <button
                                type="button"
                                onClick={closeTypeModal}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                                aria-label="閉じる"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleAddType} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="equipment-type-name"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    備品種別名
                                </label>
                                <input
                                    id="equipment-type-name"
                                    type="text"
                                    value={typeData.name}
                                    placeholder="例: プロジェクター"
                                    onChange={(e) => setTypeData("name", e.target.value)}
                                    className="border p-2 rounded w-full"
                                    required
                                />
                                {typeErrors.name && (
                                    <div className="text-red-500 text-sm mt-1">
                                        {typeErrors.name}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={closeTypeModal}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    disabled={typeProcessing}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
                                >
                                    追加
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 個体（管理番号）の登録・編集モーダル */}
            {isEquipModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeEquipModal}
                >
                    <div
                        className="bg-white w-full max-w-lg rounded-lg shadow-xl p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">
                                {isEditing ? "備品の編集" : "個体（管理番号）の登録"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeEquipModal}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                                aria-label="閉じる"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmitEquip} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="equipment-type-select"
                                        className="block text-sm font-medium text-gray-700 mb-1"
                                    >
                                        種類
                                    </label>
                                    <select
                                        id="equipment-type-select"
                                        value={equipData.equipment_type_id}
                                        onChange={(e) =>
                                            setEquipData("equipment_type_id", e.target.value)
                                        }
                                        className="border p-2 rounded w-full bg-white"
                                        required
                                    >
                                        <option value="">種類を選択</option>
                                        {types.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                    {equipErrors.equipment_type_id && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {equipErrors.equipment_type_id}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="equipment-inventory-number"
                                        className="block text-sm font-medium text-gray-700 mb-1"
                                    >
                                        管理番号
                                    </label>
                                    <input
                                        id="equipment-inventory-number"
                                        type="text"
                                        value={equipData.inventory_number}
                                        placeholder="例: PJ-001"
                                        onChange={(e) =>
                                            setEquipData("inventory_number", e.target.value)
                                        }
                                        className="border p-2 rounded w-full"
                                        required
                                    />
                                    {equipErrors.inventory_number && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {equipErrors.inventory_number}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="equipment-manufacturer"
                                        className="block text-sm font-medium text-gray-700 mb-1"
                                    >
                                        メーカー
                                    </label>
                                    <input
                                        id="equipment-manufacturer"
                                        type="text"
                                        value={equipData.manufacturer}
                                        placeholder="例: EPSON"
                                        onChange={(e) =>
                                            setEquipData("manufacturer", e.target.value)
                                        }
                                        className="border p-2 rounded w-full"
                                    />
                                    {equipErrors.manufacturer && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {equipErrors.manufacturer}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="equipment-product-number"
                                        className="block text-sm font-medium text-gray-700 mb-1"
                                    >
                                        製品管理番号
                                    </label>
                                    <input
                                        id="equipment-product-number"
                                        type="text"
                                        value={equipData.product_number}
                                        placeholder="例: EB-W06"
                                        onChange={(e) =>
                                            setEquipData("product_number", e.target.value)
                                        }
                                        className="border p-2 rounded w-full"
                                    />
                                    {equipErrors.product_number && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {equipErrors.product_number}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="equipment-product-name"
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                >
                                    製品名
                                </label>
                                <input
                                    id="equipment-product-name"
                                    type="text"
                                    value={equipData.product_name}
                                    placeholder="例: ビジネスプロジェクター"
                                    onChange={(e) =>
                                        setEquipData("product_name", e.target.value)
                                    }
                                    className="border p-2 rounded w-full"
                                />
                                {equipErrors.product_name && (
                                    <div className="text-red-500 text-sm mt-1">
                                        {equipErrors.product_name}
                                    </div>
                                )}
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={equipData.is_active}
                                    onChange={(e) => setEquipData("is_active", e.target.checked)}
                                />
                                有効
                            </label>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={closeEquipModal}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    disabled={equipProcessing}
                                    className={`${
                                        isEditing
                                            ? "bg-yellow-600 hover:bg-yellow-700"
                                            : "bg-green-600 hover:bg-green-700"
                                    } text-white px-4 py-2 rounded disabled:opacity-50`}
                                >
                                    {isEditing ? "更新" : "登録"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}