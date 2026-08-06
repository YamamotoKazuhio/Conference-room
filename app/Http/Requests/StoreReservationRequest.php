<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\Reservation;
use Carbon\Carbon;

class StoreReservationRequest extends FormRequest
{
    /**
     * リクエストの実行権限（今回は認証済みユーザー全員に許可）
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * バリデーションルール
     */
    public function rules(): array
    {
        return [
            'meeting_room_id' => ['required', 'exists:meeting_rooms,id'],
            'title' => ['required', 'string', 'max:255'],
            'date' => [
                'required',
                'date',
                'after_or_equal:today',
                function ($attribute, $value, $fail) {
                    $carbonDate = Carbon::parse($value);
                    
                    // 1. 土日のチェック
                    if ($carbonDate->isWeekend()) {
                        $fail('土曜日および日曜日は予約できません。');
                        return;
                    }

                    // 2. 祝祭日のチェック (簡易判定ロジックまたは祝日判定関数の呼び出し)
                    if ($this->isHoliday($carbonDate)) {
                        $fail('祝祭日は予約できません。');
                    }
                },
            ],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => [
                'required',
                'date_format:H:i',
                'after:start_time',
                function ($attribute, $value, $fail) {
                    $start = Carbon::parse($this->start_time);
                    $end = Carbon::parse($value);

                    // 3. 1時間単位のチェック
                    if ($start->minute !== 0 || $end->minute !== 0) {
                        $fail('予約は1時間単位で選択してください。');
                        return;
                    }

                    // 4. 利用時間帯の制限チェック (09:00-12:00 または 13:00-18:00)
                    $amStart = Carbon::parse('09:00');
                    $amEnd   = Carbon::parse('12:00');
                    $pmStart = Carbon::parse('13:00');
                    $pmEnd   = Carbon::parse('18:00');

                    // 午前枠に完全に収まっているか、午後枠に完全に収まっているか
                    $isAmValid = ($start->greaterThanOrEqualTo($amStart) && $end->lessThanOrEqualTo($amEnd));
                    $isPmValid = ($start->greaterThanOrEqualTo($pmStart) && $end->lessThanOrEqualTo($pmEnd));

                    if (!$isAmValid && !$isPmValid) {
                        $fail('予約可能な時間帯は 09:00-12:00 または 13:00-18:00 です。お昼休み(12:00-13:00)を跨ぐ予約や時間外の予約はできません。');
                        return;
                    }

                    // 5. 重複予約のチェック (同じ会議室・同じ日に時間が被っていないか)
                    $startTime = $this->start_time; // 一旦変数に入れる
                    $endTime = $value;              // $value は end_time の値

                    $exists = Reservation::where('meeting_room_id', $this->meeting_room_id)
                    ->where('date', $this->date)
                    ->where(function ($query) use ($startTime, $endTime) {
                        $query->where('start_time', '<', $endTime)
                        ->where('end_time', '>', $startTime);
                    })
                    // 編集時（Update）の場合は、自分自身の予約IDを除外する
                    ->when($this->route('reservation'), function ($query, $reservationId) {
                        $query->where('id', '!=', $reservationId);
                    })
                    ->exists();

                    if ($exists) {
                        $fail('指定された時間帯は、すでに他の予約が入っています。');
                    }
                },
            ],
        ];
    }

    /**
     * 祝祭日判定ロジック (内閣府のCSVデータやAPIの代わりに、主要な判定ロジックを実装するか外部連携させる)
     */
    private function isHoliday(Carbon $date): bool
    {
        // ※ 本閣運用では Google Calendar API や 「Breezejp/Laravel-Eshutsuryoku」などの祝日パッケージの利用を推奨。
        // ここでは例として、簡易的に日本の祝日判定を行うか、固定の祝日リスト等で検証する関数を想定しています。
        // 内閣府の祝日等URLなどから動的に取得するミドルウェア等と連動させると確実です。
        return false; 
    }
}