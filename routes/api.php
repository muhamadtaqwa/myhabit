<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FinanceController;
use App\Http\Controllers\Api\HabitController;
use App\Http\Controllers\Api\HabitLogController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::prefix('v1')->group(function () {
    // Public Auth Endpoints
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);

    // Protected Endpoints (Sanctum Bearer Token)
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Habits & Today
        Route::get('/today', [HabitController::class, 'today']);
        Route::get('/habits/manage', [HabitController::class, 'manage']);
        Route::post('/habits', [HabitController::class, 'store']);
        Route::post('/habits/reorder', [HabitController::class, 'reorder']);
        Route::put('/habits/{habit}', [HabitController::class, 'update']);
        Route::delete('/habits/{habit}', [HabitController::class, 'destroy']);
        Route::post('/habits/{habit}/archive', [HabitController::class, 'archive']);
        Route::post('/habits/{habit}/toggle', [HabitLogController::class, 'toggle']);

        // Tasks
        Route::get('/tasks', [TaskController::class, 'index']);
        Route::post('/tasks', [TaskController::class, 'store']);
        Route::put('/tasks/{task}', [TaskController::class, 'update']);
        Route::post('/tasks/{task}/toggle', [TaskController::class, 'toggle']);
        Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);

        // Finance
        Route::get('/finance', [FinanceController::class, 'index']);
        Route::post('/finance', [FinanceController::class, 'store']);
        Route::put('/finance/{transaction}', [FinanceController::class, 'update']);
        Route::delete('/finance/{transaction}', [FinanceController::class, 'destroy']);

        // Stats
        Route::get('/stats', [StatsController::class, 'index']);

        // Profile
        Route::patch('/profile', [ProfileController::class, 'update']);
        Route::put('/profile/password', [ProfileController::class, 'updatePassword']);
        Route::delete('/profile', [ProfileController::class, 'destroy']);
    });
});
