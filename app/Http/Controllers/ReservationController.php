<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateReservationRequest;
use App\Models\Equipment;
use App\Models\MeetingRoom;
use App\Models\Reservation;
use App\Models\UnavailablePeriod;
use App\Services\HolidayService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ReservationController extends Controller
{
    protected HolidayService $holidayService;

    public function __construct(HolidayService $holidayService)
    {
        $this->holidayService = $holidayService;
    }

    private function canUserReserveRoom($user, MeetingRoom $room): bool
    {
        if (!$user) {
            return false;
        }

        if ((int) ($user->is_admin ?? 0) === 1 || strtolower((string) ($user->role ?? '')) === 'admin') {
            return true;
        }

        $userDept = trim((string) ($user->department ?? ''));
        $roomLevel = trim((string) ($room->security_level ?? ''));
        $roomDept = trim((string) ($room->department ?? ''));

        if ($userDept === '総務部') {
            return $roomLevel === 'A' || ($roomDept !== '' && $roomDept !== '-' && $roomDept === '総務部');
        }

        $rawClass = $user->user_class ?? $user->class_name ?? $user->class ?? $user->rank ?? $user->role ?? '';
        $userClass = strtolower(trim((string) $rawClass));
        $matchesOwnDept = $userDept !== '' && $roomDept !== '' && $roomDept !== '-' && $roomDept === $userDept;

        if ($userClass === 'class_b' || $userClass === 'classk') {
            return $roomLevel === 'A' || $roomLevel === 'D' || $matchesOwnDept;
        }

        if ($userClass === 'class_na') {
            return $roomLevel === 'A' || $matchesOwnDept;
        }

        return false;
    }

    private function assertUserCanReserveRoomId($user, int|string $roomId): void
    {
        $room = MeetingRoom::findOrFail($roomId);
        if (!$this->canUserReserveRoom($user, $room)) {
            throw ValidationException::withMessages([
                'meeting_room_id' => 'この会議室を予約する権限がありません。',
            ]);
        }
    }

    private function validateEquipmentAvailability(Request $request, $reservationId = null)
    {
        // 備品が選択されていない場合はチェック不要
        if (!$request->has('equipment_ids') || empty($request->equipment_ids)) {
            return;
        }

        // 1. 既に予約済みかどうかのチェック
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
                'equipment_ids' => '選択した備品は、指定した時間帯に既に別の予約で使われています。',
            ]);
        }

        // 2. 選択した備品の中に「メンテナンス中のもの」が含まれていないかチェック
        $isUnderMaintenance = UnavailablePeriod::whereIn('equipment_id', (array) $request->equipment_ids)
            ->where('start_date', '<=', $request->date)
            ->where('end_date', '>=', $request->date)
            ->exists();

        if ($isUnderMaintenance) {
            throw ValidationException::withMessages([
                'equipment_ids' => '選択した備品の中に、現在メンテナンス中のものが含まれています。',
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
                    'status' => $eq->pivot->status, // 中間テーブルのステータス
                ])->toArray(),
            ];
        });

        // 親ポータルのURL（環境変数 PORTAL_URL が未設定の場合はデフォルトで設定）
        $portalUrl = env('PORTAL_URL', 'http://18.182.179.224');

        return Inertia::render('Dashboard', [
            'reservations' => $formattedReservations,
            'rooms' => MeetingRoom::orderBy('id')->get(),
            'currentMonth' => $currentMonth,
            'holidays' => $this->holidayService->getHolidays(),
            'unavailable' => UnavailablePeriod::all(),
            'portalUrl' => $portalUrl,
            'logoutUrl' => route('logout'), // サブディレクトリを考慮した正しいログアウト用URL
        ]);
    }

    public function timeline(string $date)
    {
        // 過去日のタイムライン（予約画面）への直接アクセスもガードする場合
        if (Carbon::parse($date)->lt(Carbon::today())) {
            return redirect()->route('dashboard')->withErrors(['error' => '過去日の予約画面にはアクセスできません。']);
        }

        $portalUrl = env('PORTAL_URL', 'http://18.182.179.224');

        $allEquipments = Equipment::with([
            'type',
            'unavailablePeriods',
            'reservations' => function ($query) {
                $query->withPivot('id', 'status')->with('user');
            },
        ])->get();

        return Inertia::render('Dashboard/TimelinePage', [
            'selectedDate' => $date,
            'reservations' => Reservation::with(['equipments', 'user', 'meetingRoom'])->where('date', $date)->get(),
            'rooms' => MeetingRoom::orderBy('id')->get(),
            'allEquipments' => $allEquipments,
            'portalUrl' => $portalUrl,
            'logoutUrl' => route('logout'),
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

        $portalUrl = env('PORTAL_URL', 'http://18.182.179.224');

        return Inertia::render('DashboardWeek', [
            'reservations' => $reservations,
            'rooms' => MeetingRoom::orderBy('id')->get(),
            'weekDays' => $weekDays,
            'startOfWeek' => $startDate->format('Y-m-d'),
            'holidays' => $this->holidayService->getHolidays(),
            'unavailable' => UnavailablePeriod::all(),
            'portalUrl' => $portalUrl,
            'logoutUrl' => route('logout'),
        ]);
    }

    public function store(CreateReservationRequest $request)
    {
        $validated = $request->validated();

        // 追加: 新規予約時の過去日チェック
        if (Carbon::parse($validated['date'])->lt(Carbon::today())) {
            throw ValidationException::withMessages([
                'date' => '過去日の予約はできません。',
            ]);
        }

        $this->assertUserCanReserveRoomId(Auth::user(), $validated['meeting_room_id']);
        $this->validateEquipmentAvailability($request);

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
        $reservation = Reservation::findOrFail($id);
        if (!Auth::user()->is_admin && Auth::id() !== $reservation->user_id) {
            abort(403, 'この操作は許可されていません。');
        }

        $request->validate([
            'date' => 'required|date',
            'meeting_room_id' => 'required|exists:meeting_rooms,id',
            'title' => 'required|string|max:255',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'equipment_ids' => 'array',
        ]);

        // 変更先が過去日になっていないかチェック
        if (Carbon::parse($request->date)->lt(Carbon::today())) {
            throw ValidationException::withMessages([
                'date' => '過去日へ予約を変更することはできません。',
            ]);
        }

        $this->assertUserCanReserveRoomId(Auth::user(), $request->meeting_room_id);
        $this->validateEquipmentAvailability($request, $id);

        // 修正: date と meeting_room_id を含めて更新する
        $reservation->update([
            'date' => $request->date,
            'meeting_room_id' => $request->meeting_room_id,
            'title' => $request->title,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
        ]);

        $reservation->equipments()->sync($request->equipment_ids ?? []);

        return redirect()->route('dashboard');
    }

    public function destroy($id)
    {
        $reservation = Reservation::findOrFail($id);
        if (!Auth::user()->is_admin && Auth::id() !== $reservation->user_id) {
            abort(403);
        }

        // 過去日の予約削除を制限したい場合はここにチェックを追加可能（通常は削除のみ許可することも多いです）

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

        // 追加: ドラッグ＆ドロップ等の移動先が過去日である場合のチェック
        if (Carbon::parse($request->date)->lt(Carbon::today())) {
            return back()->withErrors(['error' => '過去日への予約の移動はできません。']);
        }

        $this->assertUserCanReserveRoomId(Auth::user(), $request->meeting_room_id);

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

    public function guide()
    {
        return Inertia::render('Guide');
    }
}