<?php

namespace App\Policies;

use App\Models\Reservation;
use App\Models\User;

class ReservationPolicy
{
    /**
     * 管理者はすべての操作を無条件で許可する (共通処理)
     */
    public function before(User $user, string $ability)
    {
        if ($user->role === 'admin') {
            return true;
        }
    }

    /**
     * 予約の変更権限チェック
     */
    public function update(User $user, Reservation $reservation): bool
    {
        // 自分が登録した予約のみ変更可能
        return $user->id === $reservation->user_id;
    }

    /**
     * 予約の削除権限チェック
     */
    public function delete(User $user, Reservation $reservation): bool
    {
        // 自分が登録した予約のみ削除可能
        return $user->id === $reservation->user_id;
    }
}