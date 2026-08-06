<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class EquipmentType extends Model
{
    use HasFactory;

    protected $fillable = ['name'];

    // Equipmentとのリレーション
    public function equipments()
    {
        return $this->hasMany(Equipment::class);
    }
}