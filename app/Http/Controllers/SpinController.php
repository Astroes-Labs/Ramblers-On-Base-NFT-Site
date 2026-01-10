<?php
// app/Http/Controllers/SpinController.php
namespace App\Http\Controllers;

use App\Models\SpinAttempt;
use App\Models\WhitelistEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Carbon\Carbon;

class SpinController extends Controller
{
    /**
     * Spin the wheel
     */
    public function spin(Request $request)
    {
        $request->validate([
            'fingerprint'  => 'required|string',
            'client_time'  => 'required|date',
            'client_tz'    => 'required|integer',
        ]);

        $ip = $request->ip();
        $fingerprint = $request->fingerprint;
        $uaHash = sha1($request->userAgent());

        /* ---------- Normalize client time to UTC ---------- */
        $clientTime = Carbon::parse($request->client_time);
        $clientOffsetMinutes = (int) $request->client_tz;

        // JS getTimezoneOffset() is minutes behind UTC
        $clientUtc = $clientTime->copy()->addMinutes($clientOffsetMinutes);

        /* ---------- Rate limiting ---------- */
        $rateKey = "spin|{$ip}|{$fingerprint}";

        if (RateLimiter::tooManyAttempts($rateKey, 5)) {
            throw ValidationException::withMessages([
                'spin' => 'Too many attempts. Please slow down.',
            ]);
        }

        RateLimiter::hit($rateKey, 60);

        /* ---------- Check last spin (UTC only) ---------- */
        $attempt = SpinAttempt::where('ip', $ip)
            ->where('fingerprint', $fingerprint)
            ->first();

        if ($attempt && $attempt->last_spin_at_utc) {
            $secondsSinceLast =
                now('UTC')->diffInSeconds(
                    Carbon::parse($attempt->last_spin_at_utc),
                    false
                );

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

        /* ---------- Save spin attempt ---------- */
        SpinAttempt::updateOrCreate(
            [
                'ip' => $ip,
                'fingerprint' => $fingerprint,
            ],
            [
                'user_agent_hash' => $uaHash,

                // authoritative value
                'last_spin_at_utc' => now('UTC'),

                // optional info
                'client_tz_offset' => $clientOffsetMinutes,

                // optional legacy field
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
            'wallet' => 'required|string|max:255|regex:/^0x[a-fA-F0-9]{40}$/',
            'x_username' => 'nullable|string|min:3|max:50|regex:/^[a-zA-Z0-9_]+$/', // only alphanumeric + underscore
            'type' => 'required|in:OG,WL',
            'fingerprint' => 'required|string',
        ]);



        $ip = $request->ip();
        $fingerprint = $request->fingerprint;

        $exists = WhitelistEntry::where('ip', $ip)
            ->where('fingerprint', $fingerprint)
            ->exists();

        if ($exists) {
            return Inertia::render('RamblerQuest', [
                'submit' => [
                    'success' => false,
                    'message' => 'You are already whitelisted!',
                    'already_whitelisted' => true,  // ← This is the key flag
                ],
            ]);
        }


        WhitelistEntry::create([
            'ip' => $ip,
            'fingerprint' => $fingerprint,
            'wallet' => $request->wallet,
            'type' => $request->type,
            'x_username' => $request->x_username, // ← NEW column! Add to migration
        ]);

        return Inertia::render('RamblerQuest', [
            'submit' => [
                'success' => true,
                'message' => 'Wallet recorded successfully.',
                'already_whitelisted' => false,
            ],
        ]);
    }

    /**
     * Check if user is already whitelisted (used on page load)
     */
    public function status(Request $request)
    {
        $request->validate([
            'fingerprint' => 'required|string',
        ]);

        $ip = $request->ip();
        $fingerprint = $request->fingerprint;

        $entry = WhitelistEntry::where('ip', $ip)
            ->where('fingerprint', $fingerprint)
            ->first(['type', 'wallet']);

        if ($entry) {
            return Inertia::render('RamblerQuest', [
                'already_whitelisted' => true,
                'whitelist_type' => $entry->type,
                'wallet' => substr($entry->wallet, 0, 6) . '...' . substr($entry->wallet, -4),
            ]);
        }

        return Inertia::render('RamblerQuest', [
            'already_whitelisted' => false,
            'whitelist_type' => null,
            'wallet' => null,
        ]);
    }
}
