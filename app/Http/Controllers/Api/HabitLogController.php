<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Habit;
use App\Services\HabitService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HabitLogController extends Controller
{
    public function __construct(
        protected HabitService $habitService
    ) {}

    /**
     * Toggle habit completion log for the given date.
     */
    public function toggle(Request $request, Habit $habit): JsonResponse
    {
        $user = $request->user();

        if ($habit->user_id !== $user->id) {
            abort(403, 'Unauthorized.');
        }

        $date = $request->input('logged_date', Carbon::today()->toDateString());
        $result = $this->habitService->toggleLog($user, $habit, $date);

        return response()->json([
            'message' => $result['completed'] ? 'Habit selesai dicatat.' : 'Catatan habit dibatalkan.',
            ...$result,
        ]);
    }
}
