import React, { useState } from 'react';
import { router, usePage, Head } from '@inertiajs/react';
import { format } from 'date-fns';

export default function DashboardWeek({ reservations = [], rooms = [], weekDays = [], startOfWeek, holidays = {}, unavailable = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin' || auth?.user?.is_admin === 1 || auth?.user?.is_admin === true;
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        meeting_room_id: rooms[0]?.id || '',
        title: '',
        date: '',
        start_time: '09:00',
        end_time: '10:00',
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

    // 今日（YYYY-MM-DD）の文字列を取得
    const todayStr = format(new Date(), "yyyy-MM-dd");

    // 過去日かどうかの判定
    const isPastDate = (dateStr) => {
        return dateStr < todayStr;
    };

    // 予約不可期間かどうかの判定ロジック
    const isDayUnavailable = (dateStr) => {
        return unavailable.some(u => dateStr >= u.start_date && dateStr <= u.end_date);
    };

    // 🛑 安全に基準日(日曜日)を生成
    const getWeekStartDate = () => {
        if (startOfWeek && typeof startOfWeek === 'string' && startOfWeek.includes('-')) {
            const parts = startOfWeek.split('-');
            return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        }
        return new Date();
    };

    const currentWeekStart = getWeekStartDate();

    // カレンダーに戻る際に年月を保持する処理
    const handleBackToCalendar = () => {
        const yyyyMM = `${currentWeekStart.getFullYear()}-${String(currentWeekStart.getMonth() + 1).padStart(2, '0')}`;
        router.get(`${currentSubdirBase}/dashboard`, { month: yyyyMM });
    };

    const checkIsRestDay = (dateStr) => {
        if (!dateStr) return false;
        if (holidays && holidays[dateStr]) return true;
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            const day = d.getDay();
            return day === 0 || day === 6;
        }
        return false;
    };

    const findReservation = (roomId, dateStr, timeStr) => {
        return reservations.find(res => 
            res.meeting_room_id === roomId && 
            res.date === dateStr && 
            timeStr >= res.start_time.substring(0, 5) && 
            timeStr < res.end_time.substring(0, 5)
        );
    };

    const handleCellClick = (roomId, dateStr, timeStr) => {
        if (isPastDate(dateStr) || checkIsRestDay(dateStr) || isDayUnavailable(dateStr) || timeStr === '12:00') return;

        const existingRes = findReservation(roomId, dateStr, timeStr);
        if (existingRes) {
            const isOwner = auth?.user?.id === existingRes.user_id;
            if (isAdmin || isOwner) {
                setFormData({
                    id: existingRes.id,
                    meeting_room_id: existingRes.meeting_room_id,
                    title: existingRes.title,
                    date: existingRes.date,
                    start_time: existingRes.start_time.substring(0, 5),
                    end_time: existingRes.end_time.substring(0, 5),
                });
                setShowModal(true);
            }
        } else {
            const nextHourIndex = timeSlots.indexOf(timeStr) + 1;
            const endTimeStr = timeSlots[nextHourIndex] || '18:00';
            setFormData({
                id: null,
                meeting_room_id: roomId,
                title: '',
                date: dateStr,
                start_time: timeStr,
                end_time: endTimeStr,
            });
            setShowModal(true);
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (formData.id) {
            router.put(`${currentSubdirBase}/reservations/${formData.id}`, formData, { onSuccess: () => setShowModal(false) });
        } else {
            router.post(`${currentSubdirBase}/reservations`, formData, { onSuccess: () => setShowModal(false) });
        }
    };

    const handleDelete = () => {
        if (confirm('この予約を削除してもよろしいですか？')) {
            router.delete(`${currentSubdirBase}/reservations/${formData.id}`, { onSuccess: () => setShowModal(false) });
        }
    };

    const shiftWeek = (days) => {
        const targetDate = new Date(currentWeekStart.getTime() + days * 24 * 60 * 60 * 1000);
        const y = targetDate.getFullYear();
        const m = String(targetDate.getMonth() + 1).padStart(2, '0');
        const d = String(targetDate.getDate()).padStart(2, '0');
        router.get(`${currentSubdirBase}/dashboard/week/${y}-${m}-${d}`);
    };

    const formatWeekRange = () => {
        const endWeekDate = new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
        const formatSingle = (dObj) => `${dObj.getFullYear()}年${String(dObj.getMonth() + 1).padStart(2, '0')}月${String(dObj.getDate()).padStart(2, '0')}日`;
        return `${formatSingle(currentWeekStart)} 〜 ${formatSingle(endWeekDate)}`;
    };

    const formatDayLabel = (dateStr) => {
        const parts = dateStr.split('-');
        return `${parts[1]}月${parts[2]}日`;
    };

    const weekJa = ['日', '月', '火', '水', '木', '金', '土'];
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

    return (
        <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
            <Head title="週間予約状況一覧" />
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded shadow-sm">
                <h1 className="text-2xl font-bold text-gray-800">週間予約状況一覧</h1>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600">{auth?.user?.name || 'ゲスト'} ({isAdmin ? '管理者' : '一般'})</span>
                    <button onClick={handleBackToCalendar} className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded hover:bg-indigo-700 font-medium transition">
                        月カレンダーに戻る
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow-sm flex items-center justify-between mb-6">
                <span className="font-semibold text-gray-700">表示週の切り替え</span>
                <div className="flex gap-2 items-center">
                    <button onClick={() => shiftWeek(-7)} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 transition">&lt; 前週</button>
                    <span className="font-bold px-4 text-gray-800">{formatWeekRange()}</span>
                    <button onClick={() => shiftWeek(7)} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 transition">次週 &gt;</button>
                </div>
            </div>

            <div className="bg-white p-6 rounded shadow-sm space-y-8">
                {weekDays.map((dateStr) => {
                    const parts = dateStr.split('-');
                    const day = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
                    const holidayName = holidays ? holidays[dateStr] : null;
                    const wDay = day.getDay();
                    const isPast = isPastDate(dateStr);
                    const isRest = isPast || checkIsRestDay(dateStr) || isDayUnavailable(dateStr);

                    let titleBgClass = "bg-gray-50 text-gray-800";
                    if (isPast) titleBgClass = "bg-gray-200 text-gray-500 border-l-4 border-gray-400";
                    else if (isDayUnavailable(dateStr)) titleBgClass = "bg-gray-200 text-gray-600 border-l-4 border-gray-400";
                    else if (holidayName || wDay === 0) titleBgClass = "bg-red-50 text-red-600 border-l-4 border-red-500";
                    else if (wDay === 6) titleBgClass = "bg-blue-50 text-blue-600 border-l-4 border-blue-500";

                    return (
                        <div key={dateStr} className="border-b pb-6 last:border-0 last:pb-0">
                            <h3 className={`font-bold text-base mb-3 p-2 rounded px-3 flex items-center justify-between ${titleBgClass}`}>
                                <span>
                                    {formatDayLabel(dateStr)} ({weekJa[wDay]}) {isPast && '(過去日)'} {!isPast && isDayUnavailable(dateStr) && '(予約受付停止日)'}
                                </span>
                                {holidayName && <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded font-bold">{holidayName}</span>}
                            </h3>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse min-w-[700px]">
                                    <thead>
                                        <tr className="bg-gray-100 text-gray-700 text-xs">
                                            <th className="border p-2 w-32 text-left">会議室</th>
                                            {timeSlots.slice(0, -1).map((time) => <th key={time} className="border p-2 w-20">{time}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rooms.map((room) => (
                                            <tr key={room.id} className="text-center">
                                                <td className="border p-2 font-medium bg-gray-50 text-left text-xs text-gray-700">{room.name}</td>
                                                {timeSlots.slice(0, -1).map((time) => {
                                                    const res = findReservation(room.id, dateStr, time);
                                                    const isRestTime = time === '12:00';
                                                    let cellClass = "border p-2 text-center text-xs select-none transition h-10 ";
                                                    let cellText = '空き';

                                                    if (isRest || isRestTime) {
                                                        cellClass += "bg-gray-200 text-gray-400 pointer-events-none cursor-not-allowed";
                                                        cellText = isPast ? '過去' : '不可';
                                                    } else if (res) {
                                                        const isOwner = auth?.user && auth.user.id === res.user_id;
                                                        cellClass += (isAdmin || isOwner) ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-bold cursor-pointer" : "bg-red-50 pointer-events-none text-red-400";
                                                        cellText = res.title || '予約あり';
                                                    } else {
                                                        cellClass += "hover:bg-green-50 text-green-600 font-medium cursor-pointer";
                                                    }
                                                    return <td key={time} className={cellClass} onClick={() => handleCellClick(room.id, dateStr, time)}>{cellText}</td>;
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-bold border-b pb-2 mb-4 text-gray-800">{formData.id ? '予約の編集・削除' : '新規予約登録'}</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-gray-700">予約日</label>
                                <input type="text" disabled className="w-full border rounded p-2 bg-gray-100 text-gray-600" value={formData.date} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 text-gray-700">会議室</label>
                                <select className="w-full border rounded p-2 bg-gray-50" value={formData.meeting_room_id} onChange={e => setFormData({...formData, meeting_room_id: e.target.value})} disabled={!!formData.id}>
                                    {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 text-gray-700">タイトル</label>
                                <input type="text" required className="w-full border rounded p-2" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1/2">
                                    <label className="block text-sm font-medium mb-1 text-gray-700">開始時間</label>
                                    <select className="w-full border rounded p-2" value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})}>
                                        {timeSlots.filter(t => t !== '12:00' && t !== '18:00').map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="w-1/2">
                                    <label className="block text-sm font-medium mb-1 text-gray-700">終了時間</label>
                                    <select className="w-full border rounded p-2" value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})}>
                                        {timeSlots.filter(t => t !== '09:00' && t !== '13:00').map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-between items-center mt-6 pt-4 border-t">
                                {formData.id && <button type="button" onClick={handleDelete} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition">削除</button>}
                                <div className="flex gap-2 ml-auto">
                                    <button type="button" onClick={() => setShowModal(false)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition">キャンセル</button>
                                    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition">保存</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}