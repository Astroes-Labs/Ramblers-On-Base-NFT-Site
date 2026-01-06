<?php

namespace App\Http\Controllers;

use App\Models\SpinAttempt;
use App\Models\WhitelistEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SpinController extends Controller
{
    /**
     * Spin the wheel
     */
    public function spin(Request $request)
    {
        $request->validate([
            'fingerprint' => 'required|string',
        ]);

        $ip = $request->ip();
        $fingerprint = $request->fingerprint;
        $uaHash = sha1($request->userAgent());

        /* ---------- Rate limit ---------- */
        $key = "spin|{$ip}|{$fingerprint}";

        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'spin' => 'Too many attempts. Please slow down.',
            ]);
        }

        RateLimiter::hit($key, 60);

        /* ---------- 24h lock ---------- */
        $attempt = SpinAttempt::where('ip', $ip)
            ->where('fingerprint', $fingerprint)
            ->first();

        if ($attempt) {
            $secondsSinceLast = now()->diffInSeconds($attempt->last_spin_at);

            if ($secondsSinceLast < 86400) {
                return Inertia::render('RamblerQuest', [
                    'spin' => [
                        'canSpin' => false,
                        'remaining' => 86400 - $secondsSinceLast,
                    ],
                ]);
            }
        }

        /* ---------- Roll prize ---------- */
        $roll = random_int(1, 100);

        if ($roll <= 5) {
            $prize = 'OG';
        } elseif ($roll <= 50) {
            $prize = 'WL';
        } else {
            $prize = 'NONE';
        }

        /* ---------- Save attempt ---------- */
        SpinAttempt::updateOrCreate(
            [
                'ip' => $ip,
                'fingerprint' => $fingerprint,
            ],
            [
                'user_agent_hash' => $uaHash,
                'last_spin_at' => now(),
            ]
        );

        return Inertia::render('RamblerQuest', [
            'spin' => [
                'canSpin' => true,
                'prize' => $prize,
            ],
        ]);
    }

    /**
     * Submit wallet after win
     */
    public function submitWallet(Request $request)
    {
        $request->validate([
            'wallet' => 'required|string|max:255',
            'type' => 'required|in:OG,WL',
            'fingerprint' => 'required|string',
        ]);

        $ip = $request->ip();

        $exists = WhitelistEntry::where('ip', $ip)
            ->where('fingerprint', $request->fingerprint)
            ->exists();

        if ($exists) {
            return Inertia::render('RamblerQuest', [
                'submit' => [
                    'success' => false,
                    'message' => 'You are already whitelisted.',
                ],
            ]);
        }

        WhitelistEntry::create([
            'ip' => $ip,
            'fingerprint' => $request->fingerprint,
            'wallet' => $request->wallet,
            'type' => $request->type,
        ]);

        return Inertia::render('RamblerQuest', [
            'submit' => [
                'success' => true,
                'message' => 'Successfully whitelisted.',
            ],
        ]);
    }
}
