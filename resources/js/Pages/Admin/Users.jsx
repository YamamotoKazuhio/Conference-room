import React, { useState, useMemo, useEffect } from 'react';
import { useForm, Head } from '@inertiajs/react';

const DEPARTMENT_OPTIONS = ['総務部', '営業部', '開発部', '製造部', 'システム部'];
const JOB_CATEGORY_OPTIONS = ['B級職', 'K級職', '一般職'];
const PER_PAGE = 10;

function normalizeJobCategory(rawValue) {
    const val = String(rawValue ?? '').trim();
    if (!val) return '';

    const lower = val.toLowerCase();
    if (val === 'B級職' || lower === 'class_b' || lower === 'b級職') {
        return 'B級職';
    }
    if (val === 'K級職' || lower === 'classk' || lower === 'class_k' || lower === 'k級職') {
        return 'K級職';
    }
    if (val === '一般職' || lower === 'class_na' || lower === '一般職') {
        return '一般職';
    }

    return val;
}

function getUserJobCategory(user) {
    const raw =
        user?.role ??
        user?.job_area ??
        user?.user_class ??
        user?.class_name ??
        user?.class ??
        '';
    return normalizeJobCategory(raw);
}

function getPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
        pages.push('...');
    }

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    if (end < totalPages - 1) {
        pages.push('...');
    }

    pages.push(totalPages);
    return pages;
}

export default function Users({ users = [] }) {
    const initialFormData = {
        id: '',
        employee_number: '',
        name: '',
        full_name: '',
        department: '',
        role: '',
        email: '',
        password: '',
        password_confirmation: '',
        is_admin: false,
    };

    const { data, setData, post, put, delete: destroy, reset, clearErrors, errors } =
        useForm(initialFormData);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // 検索条件
    const [searchDepartment, setSearchDepartment] = useState('');
    const [searchRole, setSearchRole] = useState('');
    const [searchEmployeeNumber, setSearchEmployeeNumber] = useState('');
    const [searchName, setSearchName] = useState('');

    // ページネーション状態
    const [currentPage, setCurrentPage] = useState(1);

    // サブディレクトリ環境を動的に判定するベースパス
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    // 部署プルダウンの選択肢（'-' を除外し、固定候補＋DB上の既存値をマージ）
    const departmentOptions = useMemo(() => {
        const set = new Set(DEPARTMENT_OPTIONS);
        users.forEach((u) => {
            const val = String(u?.department || '').trim();
            if (val && val !== '-') {
                set.add(val);
            }
        });
        return Array.from(set);
    }, [users]);

    // 職域プルダウンの選択肢
    const roleOptions = useMemo(() => {
        const set = new Set(JOB_CATEGORY_OPTIONS);
        users.forEach((u) => {
            const normalized = getUserJobCategory(u);
            if (normalized && JOB_CATEGORY_OPTIONS.includes(normalized)) {
                set.add(normalized);
            }
        });
        return Array.from(set);
    }, [users]);

    // 絞り込み結果
    const filteredUsers = useMemo(() => {
        const empQuery = searchEmployeeNumber.trim().toLowerCase();
        const nameQuery = searchName.trim().toLowerCase();

        return users.filter((user) => {
            if (searchDepartment && String(user.department ?? '') !== searchDepartment) {
                return false;
            }
            if (searchRole && getUserJobCategory(user) !== searchRole) {
                return false;
            }
            if (empQuery) {
                const empNum = String(user.employee_number ?? '').toLowerCase();
                if (!empNum.includes(empQuery)) return false;
            }
            if (nameQuery) {
                const fullName = String(user.full_name ?? '').toLowerCase();
                const displayName = String(user.name ?? '').toLowerCase();
                if (!fullName.includes(nameQuery) && !displayName.includes(nameQuery)) {
                    return false;
                }
            }
            return true;
        });
    }, [users, searchDepartment, searchRole, searchEmployeeNumber, searchName]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PER_PAGE));

    useEffect(() => {
        setCurrentPage(1);
    }, [searchDepartment, searchRole, searchEmployeeNumber, searchName]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedUsers = useMemo(() => {
        const startIndex = (currentPage - 1) * PER_PAGE;
        return filteredUsers.slice(startIndex, startIndex + PER_PAGE);
    }, [filteredUsers, currentPage]);

    const pageNumbers = useMemo(
        () => getPageNumbers(currentPage, totalPages),
        [currentPage, totalPages]
    );

    const resetSearch = () => {
        setSearchDepartment('');
        setSearchRole('');
        setSearchEmployeeNumber('');
        setSearchName('');
        setCurrentPage(1);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        clearErrors();
        reset();
        setData(initialFormData);
    };

    // 新規登録モーダルを開く
    const openCreateModal = () => {
        clearErrors();
        reset();
        setData(initialFormData);
        setIsEditing(false);
        setIsModalOpen(true);
    };

    // 編集モーダルを開く
    const editUser = (user) => {
        clearErrors();
        setData({
            id: user.id,
            employee_number: user.employee_number ?? '',
            name: user.name ?? '',
            full_name: user.full_name ?? '',
            department: user.department ?? '',
            role: user.role ?? '',
            email: user.email ?? '',
            password: '',
            password_confirmation: '',
            is_admin: Boolean(user.is_admin),
        });
        setIsEditing(true);
        setIsModalOpen(true);
    };

    // 保存処理（サブディレクトリを考慮したURL）
    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(`${currentSubdirBase}/admin/users/${data.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            post(`${currentSubdirBase}/admin/users`, {
                onSuccess: () => closeModal(),
            });
        }
    };

    // 削除処理（サブディレクトリを考慮したURL）
    const deleteUser = (id) => {
        if (confirm('本当に削除しますか？')) {
            destroy(`${currentSubdirBase}/admin/users/${id}`);
        }
    };

    const startDisplayIndex =
        filteredUsers.length === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
    const endDisplayIndex = Math.min(currentPage * PER_PAGE, filteredUsers.length);

    return (
        <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            <Head title="ユーザー管理" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold mb-2">ユーザー管理（社内ポータル連携）</h1>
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
                    + 新規ユーザー登録
                </button>
            </div>

            {/* 検索枠 */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label
                            htmlFor="search-department"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            部署
                        </label>
                        <select
                            id="search-department"
                            className="w-full border border-gray-300 p-2 rounded bg-white text-sm"
                            value={searchDepartment}
                            onChange={(e) => setSearchDepartment(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {departmentOptions.map((dept) => (
                                <option key={dept} value={dept}>
                                    {dept}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="search-role"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            職域
                        </label>
                        <select
                            id="search-role"
                            className="w-full border border-gray-300 p-2 rounded bg-white text-sm"
                            value={searchRole}
                            onChange={(e) => setSearchRole(e.target.value)}
                        >
                            <option value="">すべて</option>
                            {roleOptions.map((roleItem) => (
                                <option key={roleItem} value={roleItem}>
                                    {roleItem}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="search-employee-number"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            社員番号
                        </label>
                        <input
                            id="search-employee-number"
                            type="text"
                            className="w-full border border-gray-300 p-2 rounded text-sm"
                            placeholder="社員番号で検索"
                            value={searchEmployeeNumber}
                            onChange={(e) => setSearchEmployeeNumber(e.target.value)}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="search-name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            氏名
                        </label>
                        <input
                            id="search-name"
                            type="text"
                            className="w-full border border-gray-300 p-2 rounded text-sm"
                            placeholder="氏名で検索"
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t text-sm text-gray-600">
                    <div>
                        {filteredUsers.length > 0
                            ? `${filteredUsers.length} 件中 ${startDisplayIndex}〜${endDisplayIndex} 件を表示`
                            : '該当: 0 件'}
                    </div>
                    <button
                        type="button"
                        onClick={resetSearch}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1.5 rounded transition-colors"
                    >
                        条件クリア
                    </button>
                </div>
            </div>

            {/* 一覧 */}
            <div className="overflow-x-auto bg-white shadow rounded">
                <table className="w-full">
                    <thead>
                        <tr className="border-b bg-gray-100 text-sm text-gray-700">
                            <th className="p-2.5 whitespace-nowrap">部署</th>
                            <th className="p-2.5 whitespace-nowrap">職域</th>
                            <th className="p-2.5 whitespace-nowrap">社員番号</th>
                            <th className="p-2.5 whitespace-nowrap">氏名</th>
                            <th className="p-2.5 whitespace-nowrap">メールアドレス</th>
                            <th className="p-2.5 whitespace-nowrap">管理者権限</th>
                            <th className="p-2.5 whitespace-nowrap">操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedUsers.length > 0 ? (
                            paginatedUsers.map((user) => {
                                const jobCategory = getUserJobCategory(user);
                                return (
                                    <tr key={user.id} className="border-b text-center hover:bg-gray-50">
                                        <td className="p-2.5">{user.department || '-'}</td>
                                        <td className="p-2.5">{jobCategory || '-'}</td>
                                        <td className="p-2.5">{user.employee_number || '-'}</td>
                                        <td className="p-2.5">{user.full_name || user.name || '-'}</td>
                                        <td className="p-2.5">{user.email}</td>
                                        <td className="p-2.5">{user.is_admin ? 'はい' : 'いいえ'}</td>
                                        <td className="p-2.5 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => editUser(user)}
                                                className="text-blue-600 hover:underline mr-2"
                                            >
                                                編集
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteUser(user.id)}
                                                className="text-red-600 hover:underline"
                                            >
                                                削除
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="7" className="p-6 text-center text-gray-500">
                                    条件に一致するユーザーが見つかりません。
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ページネーション（1ページ10件） */}
            {filteredUsers.length > 0 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                    <button
                        type="button"
                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className={`px-3 py-1.5 rounded border text-sm ${
                            currentPage === 1
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                        aria-label="前のページ"
                    >
                        &lt;
                    </button>

                    {pageNumbers.map((page, index) =>
                        page === '...' ? (
                            <span
                                key={`ellipsis-${index}`}
                                className="px-2 py-1.5 text-sm text-gray-500"
                            >
                                …
                            </span>
                        ) : (
                            <button
                                key={page}
                                type="button"
                                onClick={() => setCurrentPage(page)}
                                className={`px-3 py-1.5 rounded border text-sm ${
                                    currentPage === page
                                        ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {page}
                            </button>
                        )
                    )}

                    <button
                        type="button"
                        onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1.5 rounded border text-sm ${
                            currentPage === totalPages
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                        aria-label="次のページ"
                    >
                        &gt;
                    </button>
                </div>
            )}

            {/* 新規登録・編集モーダル */}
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
                            <h2 className="font-bold text-lg">
                                {isEditing ? 'ユーザー編集' : '新規ユーザー登録'}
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
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        部署
                                    </label>
                                    <input
                                        className="w-full border p-2 rounded"
                                        placeholder="部署"
                                        value={data.department}
                                        onChange={(e) => setData('department', e.target.value)}
                                    />
                                    {errors.department && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {errors.department}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        職域
                                    </label>
                                    <input
                                        className="w-full border p-2 rounded"
                                        placeholder="例: class_b / classk / class_NA"
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                    />
                                    {errors.role && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {errors.role}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        社員番号
                                    </label>
                                    <input
                                        className="w-full border p-2 rounded"
                                        placeholder="社員番号"
                                        value={data.employee_number}
                                        onChange={(e) => setData('employee_number', e.target.value)}
                                    />
                                    {errors.employee_number && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {errors.employee_number}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        氏名（full_name）
                                    </label>
                                    <input
                                        className="w-full border p-2 rounded"
                                        placeholder="氏名（full_name）"
                                        value={data.full_name}
                                        onChange={(e) => setData('full_name', e.target.value)}
                                    />
                                    {errors.full_name && (
                                        <div className="text-red-500 text-sm mt-1">
                                            {errors.full_name}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    表示名（name）
                                </label>
                                <input
                                    className="w-full border p-2 rounded"
                                    placeholder="表示名（name）"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                {errors.name && (
                                    <div className="text-red-500 text-sm mt-1">{errors.name}</div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    メールアドレス
                                </label>
                                <input
                                    className="w-full border p-2 rounded"
                                    placeholder="メールアドレス"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                />
                                {errors.email && (
                                    <div className="text-red-500 text-sm mt-1">{errors.email}</div>
                                )}
                            </div>

                            {!isEditing && (
                                <>
                                    <input
                                        type="password"
                                        className="w-full border p-2 rounded"
                                        placeholder="パスワード"
                                        autoComplete="new-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                    />
                                    <input
                                        type="password"
                                        className="w-full border p-2 rounded"
                                        placeholder="パスワード（確認）"
                                        autoComplete="new-password"
                                        value={data.password_confirmation}
                                        onChange={(e) =>
                                            setData('password_confirmation', e.target.value)
                                        }
                                    />
                                    {errors.password && (
                                        <div className="text-red-500 text-sm">{errors.password}</div>
                                    )}
                                </>
                            )}

                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="mr-2"
                                    checked={data.is_admin}
                                    onChange={(e) => setData('is_admin', e.target.checked)}
                                />
                                管理者権限
                            </label>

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
                                    {isEditing ? '更新' : '登録'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}