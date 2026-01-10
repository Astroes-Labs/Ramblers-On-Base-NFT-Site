<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\WhitelistEntry;
use App\Models\SpinAttempt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminController extends Controller
{
    // Setup: Create new admin via URL with token (only web dev knows)
    public function setup(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
        ]);

        if ($request->token !== env('ADMIN_SETUP_TOKEN')) {
            throw ValidationException::withMessages(['token' => 'Invalid setup token.']);
        }

        // Hardcode username/password in controller (web dev edits here)
        $username = 'admin'; // Change as needed
        $password = 'securepassword123'; // Change and hash automatically via model

        // Check if admin already exists
        if (Admin::where('username', $username)->exists()) {
            return redirect('/admin/login')->with('error', 'Admin already exists.');
        }

        Admin::create([
            'username' => $username,
            'password' => $password, // Will be hashed by model mutator
        ]);

        return redirect('/admin/login')->with('success', 'Admin created successfully. Log in now.');
    }

    // Show login page (Inertia)
    public function showLogin()
    {
        return Inertia::render('Admin/Login');
    }

    // Handle login
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        if (Auth::guard('admin')->attempt($request->only('username', 'password'))) {
            return redirect()->route('admin.dashboard');
        }

        throw ValidationException::withMessages(['username' => 'Invalid credentials.']);
    }

    // Logout
    public function logout()
    {
        Auth::guard('admin')->logout();
        return redirect('/admin/login');
    }

    // Dashboard (Inertia page for debug)
    public function dashboard()
    {
        return Inertia::render('Admin/Dashboard');
    }

    // Debug: Assign WL/OG to a user by fingerprint
    public function assignPrize(Request $request)
    {
        $request->validate([
            'fingerprint' => 'required|string',
            'type' => 'required|in:WL,OG',
            'wallet' => 'nullable|string|max:255', // Optional, if assigning wallet too
        ]);

        $ip = ''; // Fetch from SpinAttempt if needed
        $attempt = SpinAttempt::where('fingerprint', $request->fingerprint)->first();

        if ($attempt) {
            $ip = $attempt->ip;
        }

        // Create or update whitelist entry
        WhitelistEntry::updateOrCreate(
            [
                'fingerprint' => $request->fingerprint,
                'ip' => $ip,
            ],
            [
                'type' => $request->type,
                'wallet' => $request->wallet ?? 'debug_wallet',
            ]
        );

        return back()->with('success', 'Prize assigned successfully.');
    }
}