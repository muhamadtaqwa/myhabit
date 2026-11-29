<?php

namespace Tests\Feature\Api;

use App\Models\Habit;
use App\Models\HabitLog;
use App\Models\Task;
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

        $habit = Habit::create([
            'user_id' => $user->id,
            'title' => 'Olahraga',
            'time_of_day' => 'morning',
        ]);

        HabitLog::create([
            'habit_id' => $habit->id,
            'user_id' => $user->id,
            'logged_date' => Carbon::today()->toDateString(),
            'status' => 'completed',
        ]);

        Task::create([
            'user_id' => $user->id,
            'title' => 'Tugas Selesai',
            'priority' => 'medium',
            'is_completed' => true,
        ]);

        $this->getJson('/api/v1/stats')
            ->assertOk()
            ->assertJsonStructure([
                'weeklyMatrix',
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
                    'tasks_rate',
                ],
            ])
            ->assertJsonPath('metrics.total_habits', 1)
            ->assertJsonPath('metrics.best_current_streak', 1)
            ->assertJsonPath('metrics.tasks_completed', 1);
    }
}
