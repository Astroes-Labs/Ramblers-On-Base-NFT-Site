<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WhitelistEntry extends Model
{
    protected $fillable = [
        'ip',
        'fingerprint',
        'wallet',
        'type',
    ];
}
