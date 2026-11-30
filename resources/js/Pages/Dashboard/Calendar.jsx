import React from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, getDay } from "date-fns";
import { router } from "@inertiajs/react";

export default function Calendar({
    currentMonth,
    reservations,
    holidays,
    selectedDate,
    setSelectedDate,
    setShowModal,
    rooms,
    unavailable = [],
    dailyUsage = {},
}) {
    // サブディレクトリ環境を動的に判定するベースパス
    const currentSubdirBase = (() => {
        const pathname = window.location.pathname;
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length > 0 && segments[0] === 'conference-room') {
            return `${window.location.origin}/conference-room`;
        }
        return window.location.origin;
    })();

    const currentDate = new Date(currentMonth + "-01");
    const calendarDays = eachDayOfInterval({
        start: startOfWeek(currentDate),
        end: endOfWeek(endOfMonth(currentDate)),
    });

    const weeks = [];
    for (let i = 0; i < calendarDays.length; i += 7)
        weeks.push(calendarDays.slice(i, i + 7));

    // 今日（YYYY-MM-DD）の文字列を取得
    const todayStr = format(new Date(), "yyyy-MM-dd");

    return (
        <table className="w-full border-collapse bg-white">
            <thead>
                <tr>
                    <th className="border p-2 w-12 text-center text-xs font-semibold">週</th>
                    {["日", "月", "火", "水", "木", "金", "土"].map((d) => (
                        <th key={d} className="border p-2">
                            {d}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {weeks.map((week, wIdx) => (
                    <tr key={wIdx}>
                        <td className="border p-2 text-center">
                            <button
                                onClick={() => {
                                    const targetDate = format(week[0], "yyyy-MM-dd");
                                    router.get(`${currentSubdirBase}/dashboard/week/${targetDate}`);
                                }}
                                className="text-xs bg-indigo-100 hover:bg-indigo-200 px-2 py-1 rounded"
                            >
                                {wIdx + 1}週
                            </button>
                        </td>
                        {week.map((day) => {
                            const dateStr = format(day, "yyyy-MM-dd");
                            const dayOfWeek = getDay(day);
                            const holidayName = holidays[dateStr];

                            // 備品メンテナンス期間（equipment_id が紐づくもの）はカレンダー全体の予約不可から除外
                            const isUnavailable = Array.isArray(unavailable) && unavailable.some(
                                (u) => !u.equipment_id && dateStr >= u.start_date && dateStr <= u.end_date
                            );

                            const isSat = dayOfWeek === 6;
                            const isSun = dayOfWeek === 0;

                            // 過去日（今日より前の日付）の判定
                            const isPast = dateStr < todayStr;

                            // 過去日、土日、祝日、予約不可期間のいずれかに該当する場合はクリック不可にする
                            const isClickable = !isPast && !isSat && !isSun && !holidayName && !isUnavailable;

                            const usage = dailyUsage ? (dailyUsage[dateStr] || 0) : 0;

                            const totalRooms = rooms.length;
                            const fullCapacity = totalRooms * 9;

                            let statusText = "";
                            let statusColor = "text-green-600";

                            if (usage >= fullCapacity) {
                                statusText = "満室";
                                statusColor = "text-red-600";
                            } else if (usage > 3) {
                                statusText = "空きあり";
                                statusColor = "text-blue-600";
                            } else if (usage > 0) {
                                statusText = "空きわずか";
                                statusColor = "text-orange-500";
                            } else {
                                statusText = "空き";
                                statusColor = "text-green-600";
                            }

                            const textColor =
                                holidayName || isSun
                                    ? "text-red-500"
                                    : isSat
                                    ? "text-blue-500"
                                    : "text-gray-800";

                            return (
                                <td
                                    key={dateStr}
                                    className={`border p-2 h-24 transition-colors ${
                                        isClickable ? "cursor-pointer hover:bg-gray-50" : "bg-gray-100 cursor-not-allowed"
                                    } ${selectedDate === dateStr ? "bg-indigo-50" : ""}`}
                                    onClick={() => {
                                        if (isClickable) {
                                            setSelectedDate(dateStr);
                                        } else {
                                            if (isPast) {
                                                alert("過去日は予約できません。");
                                            } else {
                                                alert("この日は予約できません。");
                                            }
                                        }
                                    }}
                                >
                                    <div className={`font-bold ${textColor}`}>
                                        {format(day, "d")}
                                    </div>

                                    {/* 過去日の場合は「過去日」ラベルを表示（非クリック時） */}
                                    {isPast && (
                                        <div className="text-[10px] text-gray-400 truncate mt-1">
                                            過去日
                                        </div>
                                    )}

                                    {!isPast && !isUnavailable && !isSat && !isSun && (
                                        <div className={`text-[10px] font-bold ${statusColor}`}>
                                            {statusText}
                                        </div>
                                    )}
                                    {holidayName && (
                                        <div className="text-[10px] text-red-500 truncate mt-1">
                                            {holidayName}
                                        </div>
                                    )}
                                    {!isPast && isUnavailable && (
                                        <div className="text-[10px] text-gray-500 truncate mt-1">
                                            予約不可
                                        </div>
                                    )}
                                </td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}