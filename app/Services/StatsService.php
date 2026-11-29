<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class StatsService
{
    public function __construct(
        protected StreakService $streakService
    ) {}

    /**
     * Build statistics payload for both Web and API consumers using batched queries.
     */
    public function getStatsData(User $user): array
    {
        $today = Carbon::today();
        $todayStr = $today->toDateString();
        $thirtyDaysAgoStr = $today->copy()->subDays(30)->toDateString();

        $activeHabits = Habit::where('user_id', $user->id)
            ->where('is_archived', false)
            ->get();

        $totalActiveHabits = $activeHabits->count();
        $habitIds = $activeHabits->pluck('id')->all();

        $weeklyMatrix = $this->streakService->getWeeklyMatrix(
            $user->id,
            $todayStr,
            $totalActiveHabits
        );

        // Fetch all completed logs for active habits once (ordered ascending for streak calculation)
        $logsByHabit = [];
        if (!empty($habitIds)) {
            $rows = HabitLog::toBase()
                ->whereIn('habit_id', $habitIds)
                ->where('status', 'completed')
                ->orderBy('logged_date', 'asc')
                ->get(['habit_id', 'logged_date']);

            foreach ($rows as $row) {
                $logsByHabit[$row->habit_id][] = substr((string) $row->logged_date, 0, 10);
            }
        }

        $habits = $activeHabits
            ->map(function (Habit $habit) use ($todayStr, $thirtyDaysAgoStr, $logsByHabit) {
                $allDates = $logsByHabit[$habit->id] ?? [];
                $uniqueSortedDates = array_values(array_unique($allDates));

                $completedLast30 = 0;
                $activeDateMap = [];
                foreach ($uniqueSortedDates as $dateStr) {
                    if ($dateStr >= $thirtyDaysAgoStr && $dateStr <= $todayStr) {
                        $completedLast30++;
                    }
                    if ($dateStr <= $todayStr) {
                        $activeDateMap[$dateStr] = true;
                    }
                }

                $currentStreak = $this->streakService->calculateCurrentStreakFromDateSet(
                    $activeDateMap,
                    $todayStr
                );
                $longestStreak = $this->streakService->calculateLongestStreakFromSortedDates(
                    $uniqueSortedDates,
                    $currentStreak
                );

                return [
                    'id' => $habit->id,
                    'title' => $habit->title,
                    'icon' => $habit->icon,
                    'color' => $habit->color,
                    'time_of_day' => $habit->time_of_day,
                    'current_streak' => $currentStreak,
                    'longest_streak' => $longestStreak,
                    'completed_last_30' => $completedLast30,
                    'total_completions' => count($allDates),
                    'success_rate_30' => (int) round(($completedLast30 / 30) * 100),
                ];
            })
            ->values();

        $bestCurrentStreak = $habits->max('current_streak') ?? 0;
        $bestAllTimeStreak = $habits->max('longest_streak') ?? 0;

        $totalLogsLast30 = HabitLog::where('user_id', $user->id)
            ->where('status', 'completed')
            ->whereBetween('logged_date', [$thirtyDaysAgoStr, $todayStr])
            ->count();

        $potentialTotalLogs = $totalActiveHabits * 30;
        $overallRate30 = $potentialTotalLogs > 0
            ? (int) round(($totalLogsLast30 / $potentialTotalLogs) * 100)
            : 0;

        $weeklyAverage = count($weeklyMatrix) > 0
            ? (int) round(collect($weeklyMatrix)->avg('percentage'))
            : 0;

        $timeLabels = [
            'morning' => ['name' => 'Pagi', 'color' => '#f59e0b'],
            'afternoon' => ['name' => 'Siang', 'color' => '#0284c7'],
            'evening' => ['name' => 'Malam', 'color' => '#6366f1'],
            'anytime' => ['name' => 'Kapan Saja', 'color' => '#10b981'],
        ];

        $timeDistribution = $habits
            ->groupBy(fn ($h) => $h['time_of_day'] ?: 'anytime')
            ->map(function ($items, $timeKey) use ($totalActiveHabits, $timeLabels) {
                $meta = $timeLabels[$timeKey] ?? $timeLabels['anytime'];
                $count = $items->count();

                return [
                    'name' => $meta['name'],
                    'color' => $meta['color'],
                    'count' => $count,
                    'percentage' => $totalActiveHabits > 0
                        ? (int) round(($count / $totalActiveHabits) * 100)
                        : 0,
                ];
            })
            ->values();

        // Compute task summary in 1 single aggregate query
        $taskAgg = Task::toBase()
            ->where('user_id', $user->id)
            ->selectRaw('COUNT(*) as total, SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed')
            ->first();

        $totalTasks = (int) ($taskAgg->total ?? 0);
        $completedTasks = (int) ($taskAgg->completed ?? 0);
        $taskRate = $totalTasks > 0 ? (int) round(($completedTasks / $totalTasks) * 100) : 0;

        return [
            'weeklyMatrix' => $weeklyMatrix,
            'habits' => $habits,
            'timeDistribution' => $timeDistribution,
            'metrics' => [
                'total_habits' => $totalActiveHabits,
                'best_current_streak' => $bestCurrentStreak,
                'best_all_time_streak' => $bestAllTimeStreak,
                'overall_rate_30' => $overallRate30,
                'total_completions_30' => $totalLogsLast30,
                'weekly_average' => $weeklyAverage,
                'tasks_total' => $totalTasks,
                'tasks_completed' => $completedTasks,
                'tasks_rate' => $taskRate,
            ],
        ];
    }
}
