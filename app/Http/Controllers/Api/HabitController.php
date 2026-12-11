<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Models\Habit;
use App\Services\HabitService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class HabitController extends Controller
{
    public function __construct(
        protected HabitService $habitService
    ) {}

    /**
     * Return today's habit checklist and 7-day strip data.
     */
    public function today(Request $request): JsonResponse
    {
        $selectedDate = $request->input('date', Carbon::today()->toDateString());

        return response()->json(
            $this->habitService->getTodayData($request->user(), $selectedDate)
        );
    }

    /**
     * Return all habits (active and archived) for management.
     */
    public function manage(Request $request): JsonResponse
    {
        return response()->json(
            $this->habitService->getManageData($request->user())
        );
    }

    /**
     * Store a newly created habit.
     */
    public function store(StoreHabitRequest $request): JsonResponse
    {
        $habit = $this->habitService->createHabit($request->user(), $request->validated());

        return response()->json([
            'message' => 'Habit berhasil ditambahkan.',
            'habit' => $habit,
        ], 201);
    }

    /**
     * Update an existing habit.
     */
    public function update(UpdateHabitRequest $request, Habit $habit): JsonResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->update($request->validated());

        return response()->json([
            'message' => 'Habit berhasil diperbarui.',
            'habit' => $habit->fresh('category'),
        ]);
    }

    /**
     * Delete a habit.
     */
    public function destroy(Request $request, Habit $habit): JsonResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->delete();

        return response()->json([
            'message' => 'Habit berhasil dihapus.',
        ]);
    }

    /**
     * Toggle archive state of a habit.
     */
    public function archive(Request $request, Habit $habit): JsonResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->update(['is_archived' => !$habit->is_archived]);

        $message = $habit->is_archived ? 'Habit diarsipkan.' : 'Habit diaktifkan kembali.';

        return response()->json([
            'message' => $message,
            'habit' => $habit->fresh('category'),
        ]);
    }

    /**
     * Persist custom habit display order.
     */
    public function reorder(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $validated = $request->validate([
            'habit_ids' => ['required', 'array', 'min:1'],
            'habit_ids.*' => [
                'required',
                'integer',
                Rule::exists('habits', 'id')->where(fn ($q) => $q->where('user_id', $userId)),
            ],
        ]);

        $this->habitService->reorderHabits($request->user(), $validated['habit_ids']);

        return response()->json([
            'message' => 'Urutan habit berhasil disimpan.',
        ]);
    }

    protected function authorizeHabit(Habit $habit, $user): void
    {
        if ($habit->user_id !== $user->id) {
            abort(403, 'Unauthorized.');
        }
    }
}
