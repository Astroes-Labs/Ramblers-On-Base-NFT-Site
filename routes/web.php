<?php

use App\Http\Controllers\SpinController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\AdminController;


require __DIR__ . '/api.php';

Route::get('/', function () {
    //return Inertia::render('welcome', [
    return Inertia::render('index', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('/test', function () {
    //return Inertia::render('welcome', [
    return Inertia::render('test', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('test');


//Start Apply for Whitelist Route
Route::get('/apply-for-whitelist', function () {
    return Inertia::render('RamblerQuest', [
        'already_whitelisted' => false,  // Will be updated client-side via POST
        'whitelist_type' => null,
        'wallet' => null,
    ]);
})->name('rambler.quest');
//Original Start Apply for Whitelist Route

/*
Route::get('/rambler-quest', function () {
    return Inertia::render('RamblerQuest', [
        'already_whitelisted' => false,  // Will be updated client-side via POST
        'whitelist_type' => null,
        'wallet' => null,
    ]);
})->name('rambler.quest');

*/

// Add this new POST route for status check
Route::post('/spin/status', [SpinController::class, 'status']);
Route::post('/spin/check', [SpinController::class, 'spin'])->name('spin.spin');
Route::post('/spin/submit', [SpinController::class, 'submitWallet'])->name('spin.submit');




//End Apply for Whitelist Route

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});






// Admin setup route (one-time use, protected by token)
Route::get('/admin/setup', [AdminController::class, 'setup'])->name('admin.setup');

// Admin login routes
Route::get('/admin/login', [AdminController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminController::class, 'login']);

// Protected admin routes
Route::middleware('admin')->group(function () {
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::post('/admin/assign-prize', [AdminController::class, 'assignPrize'])->name('admin.assign-prize');
    Route::post('/admin/logout', [AdminController::class, 'logout'])->name('admin.logout');
});



require __DIR__ . '/settings.php';
