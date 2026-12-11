<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Models\Habit;
use App\Services\HabitService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HabitController extends Controller
{
    public function __construct(
        protected HabitService $habitService
    ) {}

    /**
     * Display today's habit checklist.
     */
    public function index(Request $request): Response
    {
        $selectedDate = $request->input('date', Carbon::today()->toDateString());

        return Inertia::render(
            'Today',
            $this->habitService->getTodayData($request->user(), $selectedDate, false)
        );
    }

    /**
     * Store a newly created habit.
     */
    public function store(StoreHabitRequest $request): RedirectResponse
    {
        $this->habitService->createHabit($request->user(), $request->validated());

        return redirect()->back()->with('success', 'Habit berhasil ditambahkan.');
    }

    /**
     * Update the specified habit.
     */
    public function update(UpdateHabitRequest $request, Habit $habit): RedirectResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->update($request->validated());

        return redirect()->back()->with('success', 'Habit berhasil diperbarui.');
    }

    /**
     * Remove the specified habit.
     */
    public function destroy(Request $request, Habit $habit): RedirectResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->delete();

        return redirect()->back()->with('success', 'Habit berhasil dihapus.');
    }

    /**
     * Toggle archive status of the habit.
     */
    public function archive(Request $request, Habit $habit): RedirectResponse
    {
        $this->authorizeHabit($habit, $request->user());

        $habit->update(['is_archived' => !$habit->is_archived]);

        $message = $habit->is_archived ? 'Habit diarsipkan.' : 'Habit diaktifkan kembali.';

        return redirect()->back()->with('success', $message);
    }

    /**
     * Persist custom habit display order.
     */
    public function reorder(Request $request): RedirectResponse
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

        return redirect()->back()->with('success', 'Urutan habit berhasil disimpan.');
    }

    /**
     * Manage all habits screen (active & archived).
     */
    public function manage(Request $request): Response
    {
        return Inertia::render(
            'Habits/Index',
            $this->habitService->getManageData($request->user(), false)
        );
    }

    protected function authorizeHabit(Habit $habit, $user): void
    {
        if ($habit->user_id !== $user->id) {
            abort(403);
        }
    }
}
