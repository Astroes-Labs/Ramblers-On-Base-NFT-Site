<?php

namespace App\Http\Controllers;

use App\Models\SpinAttempt;
use App\Models\WhitelistEntry;
use Illuminate\Http\Request;

class SpinController extends Controller
{
    public function check(Request $request)
    {
        $ip = $request->ip();
        $fingerprint = $request->fingerprint;
        $uaHash = sha1($request->userAgent());

        $attempt = SpinAttempt::where('ip', $ip)
            ->where('fingerprint', $fingerprint)
            ->first();

        if ($attempt && now()->diffInSeconds($attempt->last_spin_at) < 86400) {
            $remaining = 86400 - now()->diffInSeconds($attempt->last_spin_at);

            return response()->json([
                'canSpin' => false,
                'remaining' => $remaining,
            ]);
        }

        return response()->json(['canSpin' => true]);
    }

    public function submit(Request $request)
    {
        $request->validate([
            'wallet' => 'required|string',
            'type' => 'required|in:OG,WL',
            'fingerprint' => 'required|string',
        ]);

        $ip = $request->ip();

        $exists = WhitelistEntry::where('ip', $ip)
            ->where('fingerprint', $request->fingerprint)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Already rewarded',
            ]);
        }

        WhitelistEntry::create([
            'ip' => $ip,
            'fingerprint' => $request->fingerprint,
            'wallet' => $request->wallet,
            'type' => $request->type,
        ]);

        SpinAttempt::updateOrCreate(
            ['ip' => $ip, 'fingerprint' => $request->fingerprint],
            [
                'user_agent_hash' => sha1($request->userAgent()),
                'last_spin_at' => now(),
            ]
        );

        return response()->json(['success' => true]);
    }
}
