<?php

namespace App\Http\Controllers;

use App\Models\Habit;
use App\Services\HabitService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class HabitLogController extends Controller
{
    public function __construct(
        protected HabitService $habitService
    ) {}

    /**
     * Toggle habit completion for a specific date.
     */
    public function toggle(Request $request, Habit $habit): RedirectResponse
    {
        $user = $request->user();

        if ($habit->user_id !== $user->id) {
            abort(403);
        }

        $date = $request->input('logged_date', Carbon::today()->toDateString());
        $this->habitService->toggleLog($user, $habit, $date);

        return redirect()->back();
    }
}
