<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitLog;
use Carbon\Carbon;

class StreakService
{
    /**
     * Calculate the current streak for a given habit.
     */
    public function calculateCurrentStreak(Habit $habit, ?string $asOfDate = null): int
    {
        $today = $asOfDate ? Carbon::parse($asOfDate)->startOfDay() : Carbon::today();
        $todayStr = $today->toDateString();

        $dates = HabitLog::toBase()
            ->where('habit_id', $habit->id)
            ->where('status', 'completed')
            ->where('logged_date', '<=', $todayStr)
            ->pluck('logged_date')
            ->map(fn ($date) => substr((string) $date, 0, 10))
            ->all();

        return $this->calculateCurrentStreakFromDateSet(array_flip($dates), $todayStr);
    }

    /**
     * Calculate the longest/best streak ever for a given habit.
     */
    public function calculateLongestStreak(Habit $habit): int
    {
        $dates = HabitLog::toBase()
            ->where('habit_id', $habit->id)
            ->where('status', 'completed')
            ->orderBy('logged_date', 'asc')
            ->pluck('logged_date')
            ->map(fn ($date) => substr((string) $date, 0, 10))
            ->unique()
            ->values()
            ->all();

        if (empty($dates)) {
            return 0;
        }

        $todayStr = Carbon::today()->toDateString();
        $activeDates = array_filter($dates, fn ($d) => $d <= $todayStr);
        $activeCurrentStreak = $this->calculateCurrentStreakFromDateSet(
            array_flip($activeDates),
            $todayStr
        );

        return $this->calculateLongestStreakFromSortedDates($dates, $activeCurrentStreak);
    }

    /**
     * Pure in-memory current streak calculation from a flipped date set ['YYYY-MM-DD' => int].
     */
    public function calculateCurrentStreakFromDateSet(array $completedDateMap, string $asOfDate): int
    {
        $today = Carbon::parse($asOfDate)->startOfDay();
        $todayStr = $today->toDateString();
        $checkDate = $today->copy();

        if (!isset($completedDateMap[$todayStr])) {
            $checkDate->subDay();
            if (!isset($completedDateMap[$checkDate->toDateString()])) {
                return 0;
            }
        }

        $streak = 0;
        while (isset($completedDateMap[$checkDate->toDateString()])) {
            $streak++;
            $checkDate->subDay();
        }

        return $streak;
    }

    /**
     * Pure in-memory longest streak calculation from sorted unique date strings.
     */
    public function calculateLongestStreakFromSortedDates(
        array $sortedUniqueDates,
        int $activeCurrentStreak = 0
    ): int {
        if (empty($sortedUniqueDates)) {
            return $activeCurrentStreak;
        }

        $maxStreak = 1;
        $currentStreak = 1;
        $prevDate = Carbon::parse($sortedUniqueDates[0])->startOfDay();

        $count = count($sortedUniqueDates);
        for ($i = 1; $i < $count; $i++) {
            $currentDate = Carbon::parse($sortedUniqueDates[$i])->startOfDay();
            $diffInDays = (int) round($prevDate->diffInDays($currentDate));

            if ($diffInDays === 1) {
                $currentStreak++;
                if ($currentStreak > $maxStreak) {
                    $maxStreak = $currentStreak;
                }
            } elseif ($diffInDays > 1) {
                $currentStreak = 1;
            }

            $prevDate = $currentDate;
        }

        return max($maxStreak, $activeCurrentStreak);
    }

    /**
     * Get completion summary for a specific date.
     */
    public function getDailySummary(int $userId, string $date): array
    {
        return $this->getDailySummariesMap($userId, [$date])[$date];
    }

    /**
     * Batch-compute completion summaries for multiple dates using at most 2 queries total.
     */
    public function getDailySummariesMap(
        int $userId,
        array $dates,
        ?int $totalActiveHabits = null
    ): array {
        $totalHabits = $totalActiveHabits ?? Habit::where('user_id', $userId)
            ->where('is_archived', false)
            ->count();

        $completedByDate = [];
        if ($totalHabits > 0 && !empty($dates)) {
            $rows = HabitLog::toBase()
                ->join('habits', 'habit_logs.habit_id', '=', 'habits.id')
                ->where('habit_logs.user_id', $userId)
                ->where('habits.is_archived', false)
                ->where('habit_logs.status', 'completed')
                ->whereIn('habit_logs.logged_date', $dates)
                ->selectRaw('habit_logs.logged_date, COUNT(*) as aggregate')
                ->groupBy('habit_logs.logged_date')
                ->get();

            foreach ($rows as $row) {
                $dateKey = substr((string) $row->logged_date, 0, 10);
                $completedByDate[$dateKey] = (int) $row->aggregate;
            }
        }

        $result = [];
        foreach ($dates as $date) {
            $completed = $completedByDate[$date] ?? 0;
            $percentage = $totalHabits > 0 ? (int) round(($completed / $totalHabits) * 100) : 0;

            $result[$date] = [
                'date' => $date,
                'total' => $totalHabits,
                'completed' => $completed,
                'percentage' => $percentage,
            ];
        }

        return $result;
    }

    /**
     * Get weekly matrix (last 7 days up to specified date) in a batched query.
     */
    public function getWeeklyMatrix(
        int $userId,
        string $referenceDate,
        ?int $totalActiveHabits = null
    ): array {
        $end = Carbon::parse($referenceDate)->startOfDay();
        $dateObjects = [];
        $dateStrings = [];

        for ($i = 6; $i >= 0; $i--) {
            $d = $end->copy()->subDays($i);
            $dateStr = $d->toDateString();
            $dateObjects[$dateStr] = $d;
            $dateStrings[] = $dateStr;
        }

        $summaries = $this->getDailySummariesMap($userId, $dateStrings, $totalActiveHabits);
        $days = [];

        foreach ($dateStrings as $dateStr) {
            $d = $dateObjects[$dateStr];
            $summary = $summaries[$dateStr];

            $days[] = [
                'date' => $dateStr,
                'day_name' => $d->locale('id')->isoFormat('ddd'),
                'day_number' => $d->format('d'),
                'is_today' => $d->isToday(),
                'total' => $summary['total'],
                'completed' => $summary['completed'],
                'percentage' => $summary['percentage'],
            ];
        }

        return $days;
    }
}
