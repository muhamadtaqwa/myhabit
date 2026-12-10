<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\Task;
use App\Models\Transaction;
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

        // Build 30-day heatmap from already-loaded $logsByHabit (0 extra DB queries)
        $heatmapStart = $today->copy()->subDays(29);
        $heatmapStartStr = $heatmapStart->toDateString();
        $heatmapCountsByDate = [];
        foreach ($logsByHabit as $dates) {
            foreach (array_unique($dates) as $dateStr) {
                if ($dateStr >= $heatmapStartStr && $dateStr <= $todayStr) {
                    $heatmapCountsByDate[$dateStr] = ($heatmapCountsByDate[$dateStr] ?? 0) + 1;
                }
            }
        }

        $heatmap30 = [];
        for ($i = 0; $i < 30; $i++) {
            $d = $heatmapStart->copy()->addDays($i);
            $dStr = $d->toDateString();
            $completed = min($heatmapCountsByDate[$dStr] ?? 0, $totalActiveHabits);
            $pct = $totalActiveHabits > 0
                ? (int) round(($completed / $totalActiveHabits) * 100)
                : 0;

            $heatmap30[] = [
                'date' => $dStr,
                'day_number' => $d->format('j'),
                'label' => $d->copy()->locale('id')->isoFormat('D MMM'),
                'completed' => $completed,
                'total' => $totalActiveHabits,
                'percentage' => $pct,
                'is_today' => $dStr === $todayStr,
            ];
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

        // Compute task summary + pending priority/overdue breakdown in 1 single aggregate query
        $tomorrowStr = $today->copy()->addDay()->toDateString();
        $taskAgg = Task::toBase()
            ->where('user_id', $user->id)
            ->selectRaw(
                'COUNT(*) as total,
                 SUM(CASE WHEN is_completed = 1 THEN 1 ELSE 0 END) as completed,
                 SUM(CASE WHEN is_completed = 0 THEN 1 ELSE 0 END) as pending,
                 SUM(CASE WHEN is_completed = 0 AND due_date IS NOT NULL AND due_date < ? THEN 1 ELSE 0 END) as overdue,
                 SUM(CASE WHEN is_completed = 0 AND due_date IS NOT NULL AND due_date <= ? THEN 1 ELSE 0 END) as priority_high,
                 SUM(CASE WHEN is_completed = 0 AND due_date = ? THEN 1 ELSE 0 END) as priority_medium,
                 SUM(CASE WHEN is_completed = 0 AND (due_date IS NULL OR due_date > ?) THEN 1 ELSE 0 END) as priority_low',
                [$todayStr, $todayStr, $tomorrowStr, $tomorrowStr]
            )
            ->first();

        $totalTasks = (int) ($taskAgg->total ?? 0);
        $completedTasks = (int) ($taskAgg->completed ?? 0);
        $pendingTasks = (int) ($taskAgg->pending ?? 0);
        $overdueTasks = (int) ($taskAgg->overdue ?? 0);
        $highTasks = (int) ($taskAgg->priority_high ?? 0);
        $mediumTasks = (int) ($taskAgg->priority_medium ?? 0);
        $lowTasks = (int) ($taskAgg->priority_low ?? 0);
        $taskRate = $totalTasks > 0 ? (int) round(($completedTasks / $totalTasks) * 100) : 0;

        // Compute finance summary + 6-month trend using 2 batched aggregate queries
        $monthStart = $today->copy()->startOfMonth()->toDateString();
        $monthEnd = $today->copy()->endOfMonth()->toDateString();

        $financeAgg = Transaction::toBase()
            ->where('user_id', $user->id)
            ->selectRaw(
                "COUNT(*) as total_count,
                 COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
                 COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense,
                 COALESCE(SUM(CASE WHEN type = 'income' AND transaction_date BETWEEN ? AND ? THEN amount ELSE 0 END), 0) as month_income,
                 COALESCE(SUM(CASE WHEN type = 'expense' AND transaction_date BETWEEN ? AND ? THEN amount ELSE 0 END), 0) as month_expense",
                [$monthStart, $monthEnd, $monthStart, $monthEnd]
            )
            ->first();

        $financeTotalCount = (int) ($financeAgg->total_count ?? 0);
        $allTimeIncome = (int) ($financeAgg->total_income ?? 0);
        $allTimeExpense = (int) ($financeAgg->total_expense ?? 0);
        $monthIncome = (int) ($financeAgg->month_income ?? 0);
        $monthExpense = (int) ($financeAgg->month_expense ?? 0);
        $monthNet = $monthIncome - $monthExpense;
        $savingRate = $monthIncome > 0
            ? (int) max(0, round(($monthNet / $monthIncome) * 100))
            : 0;

        $trendStartMonth = $today->copy()->startOfMonth()->subMonthsNoOverflow(5);
        $trendRows = Transaction::toBase()
            ->where('user_id', $user->id)
            ->whereBetween('transaction_date', [$trendStartMonth->toDateString(), $monthEnd])
            ->selectRaw('transaction_date, type, SUM(amount) as total')
            ->groupBy('transaction_date', 'type')
            ->get();

        $monthlyTotals = [];
        foreach ($trendRows as $row) {
            $ym = substr((string) $row->transaction_date, 0, 7);
            if (!isset($monthlyTotals[$ym])) {
                $monthlyTotals[$ym] = ['income' => 0, 'expense' => 0];
            }
            if ($row->type === 'income') {
                $monthlyTotals[$ym]['income'] += (int) $row->total;
            } else {
                $monthlyTotals[$ym]['expense'] += (int) $row->total;
            }
        }

        $monthlyTrend = [];
        for ($i = 0; $i < 6; $i++) {
            $m = $trendStartMonth->copy()->addMonthsNoOverflow($i);
            $ym = $m->format('Y-m');
            $inc = $monthlyTotals[$ym]['income'] ?? 0;
            $exp = $monthlyTotals[$ym]['expense'] ?? 0;

            $monthlyTrend[] = [
                'month' => $ym,
                'label' => $m->copy()->locale('id')->isoFormat('MMM'),
                'income' => $inc,
                'expense' => $exp,
                'net' => $inc - $exp,
            ];
        }

        return [
            'weeklyMatrix' => $weeklyMatrix,
            'heatmap30' => $heatmap30,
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
                'tasks_pending' => $pendingTasks,
                'tasks_overdue' => $overdueTasks,
                'tasks_high' => $highTasks,
                'tasks_medium' => $mediumTasks,
                'tasks_low' => $lowTasks,
                'tasks_rate' => $taskRate,
            ],
            'finance' => [
                'total_count' => $financeTotalCount,
                'balance' => $allTimeIncome - $allTimeExpense,
                'total_income' => $allTimeIncome,
                'total_expense' => $allTimeExpense,
                'month_label' => $today->copy()->locale('id')->isoFormat('MMMM YYYY'),
                'month_income' => $monthIncome,
                'month_expense' => $monthExpense,
                'month_net' => $monthNet,
                'saving_rate' => $savingRate,
                'monthly_trend' => $monthlyTrend,
            ],
        ];
    }
}
