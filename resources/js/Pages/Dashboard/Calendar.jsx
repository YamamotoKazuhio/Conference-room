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
    const currentDate = new Date(currentMonth + "-01");
    const calendarDays = eachDayOfInterval({
        start: startOfWeek(currentDate),
        end: endOfWeek(endOfMonth(currentDate)),
    });

    const weeks = [];
    for (let i = 0; i < calendarDays.length; i += 7)
        weeks.push(calendarDays.slice(i, i + 7));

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
                                    // 関数内で変数を宣言・定義する
                                    const targetDate = format(week[0], "yyyy-MM-dd");
        
                                    // そのままこの中で使用する
                                    router.get(`/dashboard/week/${targetDate}`);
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
                            
                            // 予約不可期間の判定（ループ内で実行）
                            const isUnavailable = unavailable.some(u => dateStr >= u.start_date && dateStr <= u.end_date);
                            
                            const isSat = dayOfWeek === 6;
                            const isSun = dayOfWeek === 0;
                            
                            // 判定条件の更新（土日祝日または予約不可期間はクリック不可）
                            const isClickable = !isSat && !isSun && !holidayName && !isUnavailable;

                            const usage = dailyUsage ? (dailyUsage[dateStr] || 0) : 0;
    
                            //1.会議室の総数を取得
                            const totalRooms = rooms.length;

                            // 2. 満室判定の基準を算出（全会議室 × 9時間）
                            const fullCapacity = totalRooms * 9;

                            // 3. 判定ロジックを更新
                            let statusText = "";
                            let statusColor = "text-green-600";

                            // 使用時間が満室基準（例: 全会議室が稼働する最大時間）に達しているか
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
                                            alert("この日は予約できません。");
                                        }
                                    }}
                                >
                                    <div className={`font-bold ${textColor}`}>
                                        {format(day, "d")}
                                    </div>

                                    {!isUnavailable && !isSat && !isSun && (
                                        <div className={`text-[10px] font-bold ${statusColor}`}>
                                            {statusText}
                                        </div>
                                    )}
                                    {/* 祝日名の表示 */}
                                    {holidayName && (
                                        <div className="text-[10px] text-red-500 truncate mt-1">
                                            {holidayName}
                                        </div>
                                    )}
                                    {/* 不可期間の表示（必要に応じて） */}
                                    {isUnavailable && (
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