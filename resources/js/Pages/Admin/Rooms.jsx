import React, { useState, useMemo, useEffect } from 'react';
import { useForm, Head } from '@inertiajs/react';

const SECURITY_LEVEL_OPTIONS = ['A', 'B', 'C', 'D'];
const AREA_OPTIONS = ['本館', '開発棟', '製造棟'];
const DEPARTMENT_OPTIONS = ['-', '総務部', '営業部', '開発部', '製造部', 'システム部'];
const PAGE_SIZE = 10;

function buildPaginationItems(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages = new Set([
        1,
        totalPages,
        currentPage - 1,
        currentPage,
        currentPage + 1,
    ]);

    const sorted = [...pages]
        .filter((page) => page >= 1 && page <= totalPages)
        .sort((a, b) => a - b);

    const items = [];
    for (let i = 0; i < sorted.length; i += 1) {
        if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
            items.push(`ellipsis-${i}`);
        }
        items.push(sorted[i]);
    }
    return items;
}

export default function Rooms({ rooms }) {
    const initialFormData = {
        id: '',
        security_level: 'A',
        area: '本館',
        department: '-',
        name: '',
        capacity: '',
    };

    const { data, setData, post, put, delete: destroy, reset, errors } = useForm(initialFormData);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // 検索条件（プルダウン選択）
    const [searchSecurityLevel, setSearchSecurityLevel] = useState('');
    const [searchArea, setSearchArea] = useState('');
    const [searchDepartment, setSearchDepartment] = useState('');

    // ページネーション状態（1ページあたり最大10件）
    const [currentPage, setCurrentPage] = useState(1);

    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    const roomSourceList = useMemo(() => {
        if (Array.isArray(rooms)) return rooms;
        if (rooms && Array.isArray(rooms.data)) return rooms.data;
        return [];
    }, [rooms]);

    const filteredRooms = useMemo(() => {
        return roomSourceList.filter((room) => {
            if (searchSecurityLevel && (room.security_level ?? '') !== searchSecurityLevel) {
                return false;
            }
            if (searchArea && (room.area ?? '') !== searchArea) {
                return false;
            }
            if (searchDepartment && (room.department ?? '') !== searchDepartment) {
                return false;
            }
            return true;
        });
    }, [roomSourceList, searchSecurityLevel, searchArea, searchDepartment]);

    const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PAGE_SIZE));

    useEffect(() => {
        setCurrentPage(1);
    }, [searchSecurityLevel, searchArea, searchDepartment]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedRooms = useMemo(() => {
        const startIndex = (currentPage - 1) * PAGE_SIZE;
        return filteredRooms.slice(startIndex, startIndex + PAGE_SIZE);
    }, [filteredRooms, currentPage]);

    const paginationItems = useMemo(
        () => buildPaginationItems(currentPage, totalPages),
        [currentPage, totalPages]
    );

    const goToPage = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) {
            return;
        }
        setCurrentPage(page);
    };

    const resetSearch = () => {
        setSearchSecurityLevel('');
        setSearchArea('');
        setSearchDepartment('');
        setCurrentPage(1);
    };

    const openCreateModal = () => {
        reset();
        setData(initialFormData);
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const openEditModal = (room) => {
        setData({
            id: room.id,
            security_level: room.security_level || 'A',
            area: room.area || '本館',
            department: room.department || '-',
            name: room.name ?? '',
            capacity: room.capacity ?? '',
        });
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        reset();
        setData(initialFormData);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(`${currentSubdirBase}/admin/rooms/${data.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            post(`${currentSubdirBase}/admin/rooms`, {
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteRoom = (id) => {
        if (confirm('この会議室を削除しますか？')) {
            destroy(`${currentSubdirBase}/admin/rooms/${id}`);
        }
    };

    const startItemNumber = filteredRooms.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
    const endItemNumber = Math.min(currentPage * PAGE_SIZE, filteredRooms.length);

    return (
        <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            <Head title="会議室管理" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold mb-2">会議室管理</h1>
                    <a
                        href={`${currentSubdirBase}/admin/menu`}
                        className="inline-block text-indigo-600 hover:text-indigo-800 font-bold"
                    >
                        ← 管理者メニューに戻る
                    </a>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded shadow"
                >
                    + 新規会議室追加
                </button>
            </div>

            {/* 検索枠 */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            セキュリティレベル
                        </label>
                        <select
                            className="w-full border p-2 rounded bg-white"
                            value={searchSecurityLevel}
                            onChange={(e) => setSearchSecurityLevel(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {SECURITY_LEVEL_OPTIONS.map((level) => (
                                <option key={level} value={level}>
                                    {level}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            エリア
                        </label>
                        <select
                            className="w-full border p-2 rounded bg-white"
                            value={searchArea}
                            onChange={(e) => setSearchArea(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {AREA_OPTIONS.map((area) => (
                                <option key={area} value={area}>
                                    {area}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            部署
                        </label>
                        <select
                            className="w-full border p-2 rounded bg-white"
                            value={searchDepartment}
                            onChange={(e) => setSearchDepartment(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {DEPARTMENT_OPTIONS.map((dept) => (
                                <option key={dept} value={dept}>
                                    {dept}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3">
                        <span className="text-sm text-gray-600">
                            該当: {filteredRooms.length} 件
                        </span>
                        <button
                            type="button"
                            onClick={resetSearch}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm px-3 py-2 rounded"
                        >
                            条件クリア
                        </button>
                    </div>
                </div>
            </div>

            {/* 会議室一覧テーブル */}
            <div className="overflow-x-auto bg-white shadow rounded">
                <table className="w-full">
                    <thead>
                        <tr className="border-b bg-gray-100">
                            <th className="p-3">セキュリティレベル</th>
                            <th className="p-3">エリア</th>
                            <th className="p-3">部署</th>
                            <th className="p-3">会議室名</th>
                            <th className="p-3">収容人数</th>
                            <th className="p-3">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedRooms.length > 0 ? (
                            paginatedRooms.map((room) => (
                                <tr key={room.id} className="border-b text-center hover:bg-gray-50">
                                    <td className="p-3">{room.security_level || '-'}</td>
                                    <td className="p-3">{room.area || '-'}</td>
                                    <td className="p-3">{room.department || '-'}</td>
                                    <td className="p-3">{room.name}</td>
                                    <td className="p-3">{room.capacity} 人</td>
                                    <td className="p-3">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(room)}
                                            className="text-blue-600 hover:underline mr-3"
                                        >
                                            編集
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteRoom(room.id)}
                                            className="text-red-600 hover:underline"
                                        >
                                            削除
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="p-6 text-center text-gray-500">
                                    条件に一致する会議室が見つかりません。
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ページネーション（[<][1][2][3]…[>]） */}
            {filteredRooms.length > 0 && (
                <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-sm text-gray-600">
                        {startItemNumber}〜{endItemNumber}件を表示（全{filteredRooms.length}件 / {currentPage}〜{totalPages}ページ目）
                    </div>

                    <nav
                        aria-label="ページネーション"
                        className="flex items-center justify-center gap-1 select-none"
                    >
                        <button
                            type="button"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage <= 1}
                            aria-label="前のページ"
                            className="px-3 py-1.5 border rounded text-sm font-medium bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &lt;
                        </button>

                        {paginationItems.map((item) => {
                            if (typeof item === 'string' && item.startsWith('ellipsis')) {
                                return (
                                    <span
                                        key={item}
                                        className="px-2 py-1.5 text-sm text-gray-500"
                                    >
                                        …
                                    </span>
                                );
                            }

                            const isCurrent = item === currentPage;
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => goToPage(item)}
                                    aria-current={isCurrent ? 'page' : undefined}
                                    className={`px-3 py-1.5 border rounded text-sm font-medium ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white border-indigo-600'
                                            : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    {item}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            aria-label="次のページ"
                            className="px-3 py-1.5 border rounded text-sm font-medium bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            &gt;
                        </button>
                    </nav>
                </div>
            )}

            {/* 追加・編集モーダル */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeModal}
                >
                    <div
                        className="bg-white w-full max-w-lg rounded-lg shadow-xl p-6 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">
                                {isEditing ? '会議室情報の編集' : '新規会議室追加'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                                aria-label="閉じる"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    セキュリティレベル
                                </label>
                                <select
                                    className="w-full border p-2 rounded bg-white"
                                    value={data.security_level}
                                    onChange={(e) => setData('security_level', e.target.value)}
                                >
                                    {SECURITY_LEVEL_OPTIONS.map((level) => (
                                        <option key={level} value={level}>
                                            {level}
                                        </option>
                                    ))}
                                </select>
                                {errors.security_level && (
                                    <p className="text-red-600 text-sm mt-1">{errors.security_level}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    エリア
                                </label>
                                <select
                                    className="w-full border p-2 rounded bg-white"
                                    value={data.area}
                                    onChange={(e) => setData('area', e.target.value)}
                                >
                                    {AREA_OPTIONS.map((area) => (
                                        <option key={area} value={area}>
                                            {area}
                                        </option>
                                    ))}
                                </select>
                                {errors.area && (
                                    <p className="text-red-600 text-sm mt-1">{errors.area}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    部署
                                </label>
                                <select
                                    className="w-full border p-2 rounded bg-white"
                                    value={data.department}
                                    onChange={(e) => setData('department', e.target.value)}
                                >
                                    {DEPARTMENT_OPTIONS.map((dept) => (
                                        <option key={dept} value={dept}>
                                            {dept}
                                        </option>
                                    ))}
                                </select>
                                {errors.department && (
                                    <p className="text-red-600 text-sm mt-1">{errors.department}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    会議室名
                                </label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded"
                                    placeholder="例: 会議室１"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                {errors.name && (
                                    <p className="text-red-600 text-sm mt-1">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    収容人数
                                </label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded"
                                    placeholder="例: 8"
                                    value={data.capacity}
                                    onChange={(e) =>
                                        setData(
                                            'capacity',
                                            e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                        )
                                    }
                                />
                                {errors.capacity && (
                                    <p className="text-red-600 text-sm mt-1">{errors.capacity}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
                                >
                                    {isEditing ? '更新' : '追加'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}