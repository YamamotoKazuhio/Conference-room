<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\MeetingRoom;
use App\Models\Equipment;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use App\Models\UnavailablePeriod;
use Illuminate\Validation\ValidationException;
use App\Services\HolidayService;
use App\Http\Requests\CreateReservationRequest;

class ReservationController extends Controller
{
    protected HolidayService $holidayService;

    public function __construct(HolidayService $holidayService)
    {
        $this->holidayService = $holidayService;
    }

    private function validateEquipmentAvailability(Request $request, $reservationId = null)
{
    // 備品が選択されていない場合はチェック不要
    if (!$request->has('equipment_ids') || empty($request->equipment_ids)) return;

    // 1. 既に予約済みかどうかのチェック（既存コード維持）
    $conflicting = Reservation::where('date', $request->date)
        ->where(function ($query) use ($request) {
            $query->where('start_time', '<', $request->end_time)
                  ->where('end_time', '>', $request->start_time);
        })
        ->when($reservationId, fn($q) => $q->where('id', '!=', $reservationId))
        ->whereHas('equipments', function ($query) use ($request) {
            $query->whereIn('equipment_id', $request->equipment_ids);
        })
        ->exists();

    if ($conflicting) {
        throw ValidationException::withMessages([
            'equipment_ids' => '選択した備品は、指定した時間帯に既に別の予約で使われています。'
        ]);
    }

    // 2. 選択した備品の中に「メンテナンス中のもの」が含まれていないかチェック
    $isUnderMaintenance = UnavailablePeriod::whereIn('equipment_id', (array)$request->equipment_ids)
        ->where('start_date', '<=', $request->date)
        ->where('end_date', '>=', $request->date)
        ->exists();

    if ($isUnderMaintenance) {
        throw ValidationException::withMessages([
            'equipment_ids' => '選択した備品の中に、現在メンテナンス中のものが含まれています。'
        ]);
    }
}

    public function dashboard(Request $request)
    {
        $currentMonth = $request->input('month', Carbon::now()->format('Y-m'));
        $monthStart = Carbon::parse($currentMonth . '-01')->startOfMonth();
        $monthEnd = Carbon::parse($currentMonth . '-01')->endOfMonth();
        $calendarStart = $monthStart->copy()->startOfWeek(Carbon::SUNDAY)->format('Y-m-d');
        $calendarEnd = $monthEnd->copy()->endOfWeek(Carbon::SATURDAY)->format('Y-m-d');

        $reservations = Reservation::with(['meetingRoom', 'equipments', 'user'])
            ->whereBetween('date', [$calendarStart, $calendarEnd])
            ->get();

        $formattedReservations = $reservations->map(function ($res) {
            return [
                'id' => $res->id,
                'meeting_room_id' => $res->meeting_room_id,
                'user_id' => $res->user_id,
                'title' => $res->title,
                'date' => ($res->date instanceof Carbon) ? $res->date->format('Y-m-d') : $res->date,
                'start_time' => $res->start_time,
                'end_time' => $res->end_time,
                'equipments' => $res->equipments->map(fn($eq) => [
                    'id' => $eq->id,
                    'name' => $eq->type ? $eq->type->name : '備品',
                    'status' => $eq->pivot->status // 中間テーブルのステータス
                ])->toArray(),
            ];
        });

        return Inertia::render('Dashboard', [
            'reservations' => $formattedReservations,
            'rooms' => MeetingRoom::all(),
            'currentMonth' => $currentMonth,
            'holidays' => $this->holidayService->getHolidays(),
            'unavailable' => UnavailablePeriod::all(),
        ]);
    }

    public function timeline(string $date)
    {
        return Inertia::render('Dashboard/TimelinePage', [
            'selectedDate' => $date,
            'reservations' => Reservation::with(['equipments', 'user', 'meetingRoom'])->where('date', $date)->get(),
            'rooms' => MeetingRoom::all(),
            'allEquipments' => Equipment::with(['type', 'reservations.user'])->get(),
        ]);
    }

    public function week(Request $request, string $date)
    {
        $startOfWeekStr = $date ?? Carbon::now()->startOfWeek(Carbon::SUNDAY)->format('Y-m-d');
        $startDate = Carbon::parse($startOfWeekStr)->startOfWeek(Carbon::SUNDAY);
        $endDate = $startDate->copy()->endOfWeek(Carbon::SATURDAY);

        $weekDays = [];
        for ($i = 0; $i < 7; $i++) {
            $weekDays[] = $startDate->copy()->addDays($i)->format('Y-m-d');
        }

        $reservations = Reservation::with(['user', 'equipments'])
            ->whereBetween('date', [$startDate->format('Y-m-d'), $endDate->format('Y-m-d')])
            ->get();

        return Inertia::render('DashboardWeek', [
            'reservations' => $reservations,
            'rooms' => MeetingRoom::all(),
            'weekDays' => $weekDays,
            'startOfWeek' => $startDate->format('Y-m-d'),
            'holidays' => $this->holidayService->getHolidays(),
            'unavailable' => UnavailablePeriod::all(),
        ]);
    }

    public function store(CreateReservationRequest $request)
    {
        $validated = $request->validated();
        $this->validateEquipmentAvailability($request);

        // (中略: 土日祝・12時チェックは維持)

        $reservationData = $validated;
        $reservationData['user_id'] = Auth::id();
        $reservation = Reservation::create($reservationData);

        if ($request->has('equipment_ids')) {
            // 中間テーブルへステータス付きで保存
            foreach ($request->equipment_ids as $id) {
                $reservation->equipments()->attach($id, ['status' => 'reserved']);
            }
        }
        
        return redirect()->route('dashboard');
    }

    public function update(Request $request, $id)
    {
        // ... (updateメソッドは権限チェックと重複チェックが複雑なため、順次サービス化を推奨)
        $reservation = Reservation::findOrFail($id);
        if (!Auth::user()->is_admin && Auth::id() !== $reservation->user_id) {
            abort(403, 'この操作は許可されていません。');
        }
        
        $request->validate([
            'title' => 'required|string|max:255',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'equipment_ids' => 'array',
        ]);
        
        $this->validateEquipmentAvailability($request, $id);
        
        // ... 残りのupdate処理
        $reservation->update(['title' => $request->title, 'start_time' => $request->start_time, 'end_time' => $request->end_time]);
        $reservation->equipments()->sync($request->equipment_ids ?? []);
        return redirect()->route('dashboard');
    }

    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);
        if (!Auth::user()->is_admin && Auth::id() !== $reservation->user_id) {
            abort(403);
        }

        // 備品のステータスを更新（削除時は不要のため、attachの解除のみ）
        $reservation->equipments()->detach();
        $reservation->delete();

        return redirect()->route('dashboard');
    }

    public function move(Request $request, $id)
    {
        $reservation = Reservation::findOrFail($id);

        // 権限チェック（本人または管理者のみ）
        if (!Auth::user()->is_admin && Auth::id() !== $reservation->user_id) {
            return back()->withErrors(['error' => '権限がありません。']);
        }

        // 予約時間の計算（例：開始時間から1時間後に終了するようにする）
        $start = Carbon::parse($request->start_time);
        $end = $start->copy()->addHour();

        $reservation->update([
            'date' => $request->date,
            'start_time' => $start->format('H:i'),
            'end_time' => $end->format('H:i'),
            'meeting_room_id' => $request->meeting_room_id,
        ]);

        return redirect()->back();
    }

    public function guide() { return Inertia::render('Guide'); }
}