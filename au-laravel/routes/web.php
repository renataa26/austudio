<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'app');
Route::match(['get', 'post'], '/auth', AuthController::class)->name('auth');
// Keep old bookmarks working while the Laravel app is the only entry point.
Route::redirect('/dist', '/', 302);
Route::redirect('/dist/{path}', '/', 302)->where('path', '.*');
