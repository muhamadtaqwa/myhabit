<?php

namespace Tests\Feature\Api;

use App\Models\Habit;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HabitApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_fetch_today_data_and_toggle_habit(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $habit = Habit::create([
            'user_id' => $user->id,
            'title' => 'Sholat Subuh',
            'time_of_day' => 'morning',
            'icon' => 'Sun',
            'color' => '#f59e0b',
        ]);

        $today = Carbon::today()->toDateString();

        $this->getJson("/api/v1/today?date={$today}")
            ->assertOk()
            ->assertJsonStructure([
                'habits',
                'selectedDate',
                'dateStrip',
                'categories',
                'dailySummary' => ['date', 'total', 'completed', 'percentage'],
            ])
            ->assertJsonPath('habits.0.is_completed', false);

        // Toggle ON
        $this->postJson("/api/v1/habits/{$habit->id}/toggle", ['logged_date' => $today])
            ->assertOk()
            ->assertJson(['completed' => true]);

        $this->getJson("/api/v1/today?date={$today}")
            ->assertOk()
            ->assertJsonPath('habits.0.is_completed', true)
            ->assertJsonPath('dailySummary.completed', 1);

        // Toggle OFF
        $this->postJson("/api/v1/habits/{$habit->id}/toggle", ['logged_date' => $today])
            ->assertOk()
            ->assertJson(['completed' => false]);
    }

    public function test_user_can_crud_and_archive_habits(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        // Create
        $createRes = $this->postJson('/api/v1/habits', [
            'title' => 'Baca Buku 15 Menit',
            'description' => 'Sebelum tidur',
            'time_of_day' => 'evening',
            'icon' => 'BookOpen',
            'color' => '#6366f1',
        ]);
        $createRes->assertCreated()->assertJsonPath('habit.title', 'Baca Buku 15 Menit');
        $habitId = $createRes->json('habit.id');

        // Update
        $this->putJson("/api/v1/habits/{$habitId}", [
            'title' => 'Baca Buku 30 Menit',
            'time_of_day' => 'evening',
        ])->assertOk()->assertJsonPath('habit.title', 'Baca Buku 30 Menit');

        // Archive
        $this->postJson("/api/v1/habits/{$habitId}/archive")
            ->assertOk()
            ->assertJsonPath('habit.is_archived', true);

        // Manage lists archived & active
        $this->getJson('/api/v1/habits/manage')
            ->assertOk()
            ->assertJsonCount(1, 'habits');

        // Delete
        $this->deleteJson("/api/v1/habits/{$habitId}")->assertOk();
        $this->assertDatabaseMissing('habits', ['id' => $habitId]);
    }

    public function test_user_cannot_modify_other_users_habit(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $habit = Habit::create([
            'user_id' => $owner->id,
            'title' => 'Private',
            'time_of_day' => 'anytime',
        ]);

        Sanctum::actingAs($other);

        $this->putJson("/api/v1/habits/{$habit->id}", [
            'title' => 'Hijack',
            'time_of_day' => 'anytime',
        ])->assertForbidden();

        $this->postJson("/api/v1/habits/{$habit->id}/toggle")->assertForbidden();
        $this->deleteJson("/api/v1/habits/{$habit->id}")->assertForbidden();
    }

    public function test_invalid_date_falls_back_safely_and_today_avoids_n_plus_one_queries(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        for ($i = 1; $i <= 10; $i++) {
            Habit::create([
                'user_id' => $user->id,
                'title' => "Habit {$i}",
                'time_of_day' => 'morning',
            ]);
        }

        // Malformed date falls back cleanly to today instead of throwing 500
        $this->getJson('/api/v1/today?date=not-a-valid-date')
            ->assertOk()
            ->assertJsonPath('selectedDate', Carbon::today()->toDateString());

        // Query count stays constant regardless of 10+ habits
        \Illuminate\Support\Facades\DB::enableQueryLog();
        \Illuminate\Support\Facades\DB::flushQueryLog();

        $this->getJson('/api/v1/today')->assertOk()->assertJsonCount(10, 'habits');

        $queries = \Illuminate\Support\Facades\DB::getQueryLog();
        \Illuminate\Support\Facades\DB::disableQueryLog();

        $this->assertLessThanOrEqual(8, count($queries));
    }

    public function test_user_cannot_assign_another_users_private_category(): void
    {
        $owner = User::factory()->create();
        $attacker = User::factory()->create();

        $privateCategory = \App\Models\Category::create([
            'user_id' => $owner->id,
            'name' => 'Private Cat',
            'color' => '#000000',
            'icon' => 'Folder',
        ]);

        Sanctum::actingAs($attacker);

        $this->postJson('/api/v1/habits', [
            'title' => 'Habit Hack',
            'time_of_day' => 'anytime',
            'category_id' => $privateCategory->id,
        ])->assertStatus(422)
          ->assertJsonValidationErrors(['category_id']);
    }

    public function test_user_can_reorder_habits_via_api(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $habitA = Habit::create(['user_id' => $user->id, 'title' => 'A', 'time_of_day' => 'morning', 'sort_order' => 1]);
        $habitB = Habit::create(['user_id' => $user->id, 'title' => 'B', 'time_of_day' => 'evening', 'sort_order' => 2]);

        $this->postJson('/api/v1/habits/reorder', [
            'habit_ids' => [$habitB->id, $habitA->id],
        ])->assertOk();

        $this->assertEquals(1, $habitB->fresh()->sort_order);
        $this->assertEquals(2, $habitA->fresh()->sort_order);
    }
}
