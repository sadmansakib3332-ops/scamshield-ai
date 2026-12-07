<?php

use App\Http\Controllers\FrontendController;
use Illuminate\Support\Facades\Route;

Route::get('/', FrontendController::class)->name('home');

Route::get('/{any}', FrontendController::class)
    ->where('any', '^(?!api(?:/|$)|up(?:/|$)|assets(?:/|$)|build(?:/|$)|storage(?:/|$)).*');
