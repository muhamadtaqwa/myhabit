<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class HabitService
{
    public function __construct(
        protected StreakService $streakService
    ) {}

    /**
     * Build today's habit checklist, 7-day strip, categories, and daily summary
     * using batched queries (no per-habit N+1 queries).
     */
    public function getTodayData(User $user, ?string $selectedDate = null, bool $includeCategories = true): array
    {
        try {
            $parsedDate = $selectedDate
                ? Carbon::parse($selectedDate)->startOfDay()
                : Carbon::today();
        } catch (\Throwable) {
            $parsedDate = Carbon::today();
        }

        $normalizedDate = $parsedDate->toDateString();

        // Load active habits once
        $activeHabits = Habit::with(['category'])
            ->where('user_id', $user->id)
            ->where('is_archived', false)
            ->orderBy('sort_order', 'asc')
            ->orderBy('created_at', 'asc')
            ->get();

        $totalActiveHabits = $activeHabits->count();
        $habitIds = $activeHabits->pluck('id')->all();

        // Build 7-day strip dates and batch-fetch daily summaries in 1 query
        $stripDateObjects = [];
        $stripDates = [];
        for ($i = -3; $i <= 3; $i++) {
            $d = $parsedDate->copy()->addDays($i);
            $dStr = $d->toDateString();
            $stripDateObjects[$dStr] = $d;
            $stripDates[] = $dStr;
        }

        $summariesMap = $this->streakService->getDailySummariesMap(
            $user->id,
            $stripDates,
            $totalActiveHabits
        );

        $dateStrip = [];
        foreach ($stripDates as $dStr) {
            $d = $stripDateObjects[$dStr];
            $summary = $summariesMap[$dStr];

            $dateStrip[] = [
                'date' => $dStr,
                'day_name' => $d->locale('id')->isoFormat('ddd'),
                'day_number' => $d->format('j'),
                'is_today' => $d->isToday(),
                'is_selected' => $dStr === $normalizedDate,
                'completed' => $summary['completed'],
                'total' => $summary['total'],
                'percentage' => $summary['percentage'],
            ];
        }

        // Batch-fetch completed log dates for all active habits up to selectedDate in 1 query
        $logsByHabit = [];
        if (!empty($habitIds)) {
            $logRows = HabitLog::toBase()
                ->whereIn('habit_id', $habitIds)
                ->where('status', 'completed')
                ->where('logged_date', '<=', $normalizedDate)
                ->get(['habit_id', 'logged_date']);

            foreach ($logRows as $row) {
                $dateStr = substr((string) $row->logged_date, 0, 10);
                $logsByHabit[$row->habit_id][$dateStr] = true;
            }
        }

        $habits = $activeHabits
            ->map(function (Habit $habit) use ($normalizedDate, $logsByHabit) {
                $completedDatesMap = $logsByHabit[$habit->id] ?? [];

                return [
                    'id' => $habit->id,
                    'title' => $habit->title,
                    'description' => $habit->description,
                    'icon' => $habit->icon,
                    'color' => $habit->color,
                    'time_of_day' => $habit->time_of_day,
                    'category_id' => $habit->category_id,
                    'category' => $habit->category ? [
                        'id' => $habit->category->id,
                        'name' => $habit->category->name,
                        'color' => $habit->category->color,
                        'icon' => $habit->category->icon,
                    ] : null,
                    'is_completed' => isset($completedDatesMap[$normalizedDate]),
                    'current_streak' => $this->streakService->calculateCurrentStreakFromDateSet(
                        $completedDatesMap,
                        $normalizedDate
                    ),
                ];
            })
            ->values();

        $payload = [
            'habits' => $habits,
            'selectedDate' => $normalizedDate,
            'dateStrip' => $dateStrip,
            'dailySummary' => $summariesMap[$normalizedDate],
        ];

        if ($includeCategories) {
            $payload['categories'] = $this->getAvailableCategories($user);
        }

        return $payload;
    }

    /**
     * Get all active and archived habits along with optional categories.
     */
    public function getManageData(User $user, bool $includeCategories = true): array
    {
        $habits = Habit::with('category')
            ->where('user_id', $user->id)
            ->orderBy('is_archived', 'asc')
            ->orderBy('sort_order', 'asc')
            ->orderBy('created_at', 'desc')
            ->get();

        $payload = [
            'habits' => $habits,
        ];

        if ($includeCategories) {
            $payload['categories'] = $this->getAvailableCategories($user);
        }

        return $payload;
    }

    /**
     * Create a new habit for the user.
     */
    public function createHabit(User $user, array $data): Habit
    {
        $maxSort = Habit::where('user_id', $user->id)->max('sort_order') ?? 0;

        $habit = $user->habits()->create([
            'category_id' => $data['category_id'] ?? null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'icon' => $data['icon'] ?? 'Check',
            'color' => $data['color'] ?? '#0284c7',
            'time_of_day' => $data['time_of_day'],
            'sort_order' => $maxSort + 1,
        ]);

        return $habit->load('category');
    }

    /**
     * Persist custom display order for the user's habits in one transaction,
     * updating only rows whose sort_order actually changed.
     */
    public function reorderHabits(User $user, array $orderedIds): void
    {
        $existingOrders = Habit::where('user_id', $user->id)
            ->pluck('sort_order', 'id')
            ->all();

        $cleanIds = [];
        $seen = [];
        foreach ($orderedIds as $id) {
            $intId = (int) $id;
            if (isset($existingOrders[$intId]) && !isset($seen[$intId])) {
                $cleanIds[] = $intId;
                $seen[$intId] = true;
            }
        }

        foreach (array_keys($existingOrders) as $remainingId) {
            if (!isset($seen[$remainingId])) {
                $cleanIds[] = $remainingId;
            }
        }

        DB::transaction(function () use ($user, $cleanIds, $existingOrders) {
            foreach ($cleanIds as $index => $habitId) {
                $newOrder = $index + 1;
                if (($existingOrders[$habitId] ?? null) !== $newOrder) {
                    Habit::where('user_id', $user->id)
                        ->where('id', $habitId)
                        ->update(['sort_order' => $newOrder]);
                }
            }
        });
    }

    /**
     * Toggle completion log for a habit on a specific date.
     */
    public function toggleLog(User $user, Habit $habit, string $date): array
    {
        try {
            $parsedDate = Carbon::parse($date)->toDateString();
        } catch (\Throwable) {
            $parsedDate = Carbon::today()->toDateString();
        }

        $log = HabitLog::where('habit_id', $habit->id)
            ->where('logged_date', $parsedDate)
            ->first();

        if ($log) {
            $log->delete();
            $completed = false;
        } else {
            HabitLog::create([
                'habit_id' => $habit->id,
                'user_id' => $user->id,
                'logged_date' => $parsedDate,
                'status' => 'completed',
            ]);
            $completed = true;
        }

        return [
            'habit_id' => $habit->id,
            'logged_date' => $parsedDate,
            'completed' => $completed,
        ];
    }

    protected function getAvailableCategories(User $user)
    {
        return Category::where(function ($q) use ($user) {
            $q->whereNull('user_id')->orWhere('user_id', $user->id);
        })->get();
    }
}
