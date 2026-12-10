<?php

namespace Tests\Feature\Api;

use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\Task;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StatsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_stats_endpoint_returns_expected_structure_and_metrics(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $today = Carbon::today();
        $todayStr = $today->toDateString();
        $yesterdayStr = $today->copy()->subDay()->toDateString();
        $tomorrowStr = $today->copy()->addDay()->toDateString();
        $nextWeekStr = $today->copy()->addDays(5)->toDateString();

        $habit = Habit::create([
            'user_id' => $user->id,
            'title' => 'Olahraga',
            'time_of_day' => 'morning',
        ]);

        HabitLog::create([
            'habit_id' => $habit->id,
            'user_id' => $user->id,
            'logged_date' => $todayStr,
            'status' => 'completed',
        ]);

        Task::create([
            'user_id' => $user->id,
            'title' => 'Tugas Selesai',
            'priority' => 'medium',
            'is_completed' => true,
        ]);

        Task::create([
            'user_id' => $user->id,
            'title' => 'Tugas Terlambat',
            'due_date' => $yesterdayStr,
            'priority' => 'high',
            'is_completed' => false,
        ]);

        Task::create([
            'user_id' => $user->id,
            'title' => 'Tugas Besok',
            'due_date' => $tomorrowStr,
            'priority' => 'medium',
            'is_completed' => false,
        ]);

        Task::create([
            'user_id' => $user->id,
            'title' => 'Tugas Santai',
            'due_date' => $nextWeekStr,
            'priority' => 'low',
            'is_completed' => false,
        ]);

        Transaction::create([
            'user_id' => $user->id,
            'type' => 'income',
            'amount' => 1000000,
            'category' => 'Lainnya',
            'title' => 'Gaji',
            'transaction_date' => $todayStr,
        ]);

        Transaction::create([
            'user_id' => $user->id,
            'type' => 'expense',
            'amount' => 250000,
            'category' => 'Lainnya',
            'title' => 'Belanja',
            'transaction_date' => $todayStr,
        ]);

        $this->getJson('/api/v1/stats')
            ->assertOk()
            ->assertJsonStructure([
                'weeklyMatrix',
                'heatmap30',
                'habits',
                'timeDistribution',
                'metrics' => [
                    'total_habits',
                    'best_current_streak',
                    'best_all_time_streak',
                    'overall_rate_30',
                    'total_completions_30',
                    'weekly_average',
                    'tasks_total',
                    'tasks_completed',
                    'tasks_pending',
                    'tasks_overdue',
                    'tasks_high',
                    'tasks_medium',
                    'tasks_low',
                    'tasks_rate',
                ],
                'finance' => [
                    'total_count',
                    'balance',
                    'total_income',
                    'total_expense',
                    'month_label',
                    'month_income',
                    'month_expense',
                    'month_net',
                    'saving_rate',
                    'monthly_trend',
                ],
            ])
            ->assertJsonPath('metrics.total_habits', 1)
            ->assertJsonPath('metrics.best_current_streak', 1)
            ->assertJsonPath('metrics.tasks_total', 4)
            ->assertJsonPath('metrics.tasks_completed', 1)
            ->assertJsonPath('metrics.tasks_pending', 3)
            ->assertJsonPath('metrics.tasks_overdue', 1)
            ->assertJsonPath('metrics.tasks_high', 1)
            ->assertJsonPath('metrics.tasks_medium', 1)
            ->assertJsonPath('metrics.tasks_low', 1)
            ->assertJsonPath('metrics.tasks_rate', 25)
            ->assertJsonPath('finance.total_count', 2)
            ->assertJsonPath('finance.balance', 750000)
            ->assertJsonPath('finance.month_income', 1000000)
            ->assertJsonPath('finance.month_expense', 250000)
            ->assertJsonPath('finance.month_net', 750000)
            ->assertJsonPath('finance.saving_rate', 75)
            ->assertJsonCount(6, 'finance.monthly_trend');
    }
}
