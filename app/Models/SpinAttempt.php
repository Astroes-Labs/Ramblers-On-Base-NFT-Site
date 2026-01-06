<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SpinAttempt extends Model
{
    protected $fillable = [
        'ip',
        'fingerprint',
        'user_agent_hash',
        'last_spin_at',
    ];

    protected $dates = ['last_spin_at'];
}

