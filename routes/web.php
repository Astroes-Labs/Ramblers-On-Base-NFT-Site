<?php

use App\Http\Controllers\SpinController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;


require __DIR__.'/api.php';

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
Route::get('/rambler-quest', function () {
    return Inertia::render('RamblerQuest'); 
})->name('rambler.quest'); // <<< The route name is essential

Route::post('/api/spin/check', [SpinController::class, 'check']);
Route::post('/api/spin/submit', [SpinController::class, 'submit']);

Route::get('/rambler.quest', function () {
    return Inertia::render('RamblerQuest');
});
//End Apply for Whitelist Route

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
