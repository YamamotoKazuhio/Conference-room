import React, { useState } from "react";
import { router, usePage, Head } from "@inertiajs/react";
import { format, addMonths, subMonths } from "date-fns";
import Calendar from "./Dashboard/Calendar";

export default function Dashboard({
    reservations = [],
    rooms = [],
    currentMonth,
    holidays = {},
    unavailable = [],
    dailyUsage = {},
}) {
    const { auth } = usePage().props;
    const [currentDate, setCurrentDate] = useState(
        new Date(currentMonth + "-01"),
    );

    const isAdmin =
        auth?.user?.role === "admin" ||
        auth?.user?.is_admin === 1 ||
        auth?.user?.is_admin === true;

    // ログインユーザー自身の予約のみを抽出
    const myReservations = reservations
        .filter((res) => res.user_id === auth?.user?.id)
        .sort(
            (a, b) =>
                new Date(a.date + " " + a.start_time) -
                new Date(b.date + " " + b.start_time),
        );

    const handlePrevMonth = () => {
        const newDate = subMonths(currentDate, 1);
        setCurrentDate(newDate);
        router.get(
            "/dashboard",
            { month: format(newDate, "yyyy-MM") },
            { preserveState: true },
        );
    };

    const handleNextMonth = () => {
        const newDate = addMonths(currentDate, 1);
        setCurrentDate(newDate);
        router.get(
            "/dashboard",
            { month: format(newDate, "yyyy-MM") },
            { preserveState: true },
        );
    };

    const handleCurrentMonth = () => {
        const today = new Date();
        setCurrentDate(today);
        router.get(
            "/dashboard",
            { month: format(today, "yyyy-MM") },
            { preserveState: true },
        );
    };

    return (
        <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
            <Head title="会議予約一覧" />
            {/* ヘッダーエリア */}
            <div className="flex flex-wrap justify-between items-center mb-6 bg-white p-4 rounded shadow-sm gap-4">
                <h1 className="text-2xl font-bold text-gray-800">
                    会議室予約システム
                </h1>

                <div className="flex items-center gap-4">
                    <a
                        href="/guide"
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm"
                    >
                        📢 操作ガイド
                    </a>
                    {isAdmin && (
                        <a
                            href="/admin/menu"
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 font-bold text-sm"
                        >
                            ⚙️ 管理者メニュー
                        </a>
                    )}
                    <div className="flex items-center gap-3 border-l pl-4">
                        <span className="text-gray-600 text-sm">
                            {auth?.user?.name || "ゲスト"}
                        </span>
                        <button
                            onClick={() => router.post("/logout")}
                            className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200"
                        >
                            ログアウト
                        </button>
                    </div>
                </div>
            </div>

            {/* 縦並びのレイアウト設定：flex-col を使用 */}
            <div className="flex flex-col gap-6">
                {/* 上段：カレンダー表示 */}
                <div className="w-full">
                    <div className="bg-white p-4 rounded shadow-sm flex items-center justify-between mb-6">
                        <button
                            onClick={handlePrevMonth}
                            className="bg-gray-100 px-3 py-1 rounded text-sm hover:bg-gray-200"
                        >
                            &lt; 前月
                        </button>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-lg">
                                {format(currentDate, "yyyy年MM月")}
                            </span>
                            <button
                                onClick={handleCurrentMonth}
                                className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100"
                            >
                                今月
                            </button>
                        </div>
                        <button
                            onClick={handleNextMonth}
                            className="bg-gray-100 px-3 py-1 rounded text-sm hover:bg-gray-200"
                        >
                            次月 &gt;
                        </button>
                    </div>

                    <Calendar
                        currentMonth={format(currentDate, "yyyy-MM")}
                        reservations={reservations}
                        holidays={holidays}
                        rooms={rooms}
                        setSelectedDate={(dateStr) =>
                            router.get(`/dashboard/timeline/${dateStr}`)
                        }
                        unavailable={unavailable}
                        dailyUsage={dailyUsage}
                    />
                </div>

                {/* 右側（または下段）：マイ予約一覧 */}
                <div className="w-full">
                    <div className="bg-white p-5 rounded shadow-sm border border-gray-200">
                        <h2 className="text-lg font-bold mb-4 border-b pb-2 text-gray-700">
                            マイ予約一覧
                        </h2>
                        {myReservations.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {myReservations.map((res) => (
                                    <div
                                        key={res.id}
                                        className="p-3 bg-gray-50 rounded border border-gray-100 text-sm shadow-sm hover:shadow-md transition"
                                    >
                                        <div className="font-bold text-indigo-700">
                                            {res.date}
                                        </div>
                                        <div className="text-gray-700 mt-1">
                                            <span className="font-semibold">
                                                時間:{" "}
                                            </span>
                                            {res.start_time.substring(0, 5)} -{" "}
                                            {res.end_time.substring(0, 5)}
                                        </div>
                                        <div className="text-gray-700">
                                            <span className="font-semibold">
                                                場所:{" "}
                                            </span>
                                            {res.meeting_room
                                                ? res.meeting_room.name
                                                : rooms.find(
                                                      (r) =>
                                                          r.id ===
                                                          res.meeting_room_id,
                                                  )?.name || "不明"}
                                        </div>

                                        {/* 備品予約がある場合のみ表示 */}
                                        {res.equipments &&
                                            res.equipments.length > 0 && (
                                                <div className="text-gray-700 mt-1">
                                                    <span className="font-semibold">
                                                        備品:{" "}
                                                    </span>
                                                    <span className="text-indigo-600">
                                                        {res.equipments
                                                            .map(
                                                                (eq) => eq.name,
                                                            )
                                                            .join(", ")}
                                                    </span>
                                                </div>
                                            )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm text-center py-4">
                                現在、予約はありません。
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
