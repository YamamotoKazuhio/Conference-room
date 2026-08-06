<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class CreateReservationRequest extends FormRequest
{
    /**
     * このリクエストを実行する権限があるか判定
     */
    public function authorize(): bool
    {
        return Auth::check();
    }

    /**
     * バリデーションルールの定義
     */
    public function rules(): array
    {
        return [
            // 会議室IDの必須および存在チェック
            'meeting_room_id' => ['required', 'exists:meeting_rooms,id'],
            
            // タイトル
            'title' => ['required', 'string', 'max:255'],
            
            // 日付
            'date' => ['required', 'date'],
            
            // 開始時間 (H:i形式)
            'start_time' => ['required', 'date_format:H:i'],
            
            // 終了時間 (開始時間より後であること)
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            
            // 備品IDの配列チェック
            'equipment_ids' => ['nullable', 'array'],
            'equipment_ids.*' => ['exists:equipments,id'],
        ];
    }

    /**
     * バリデーションエラーメッセージのカスタマイズ（任意）
     */
    public function messages(): array
    {
        return [
            'meeting_room_id.required' => '会議室を選択してください。',
            'meeting_room_id.exists' => '選択された会議室は存在しません。',
            'title.required' => 'タイトルを入力してください。',
            'date.required' => '日付を選択してください。',
            'start_time.required' => '開始時間を入力してください。',
            'end_time.after' => '終了時間は開始時間より後の時間を指定してください。',
        ];
    }
}