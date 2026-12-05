<?php

namespace Tests\Feature\Api;

use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_crud_and_toggle_tasks(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        // Store
        $res = $this->postJson('/api/v1/tasks', [
            'title' => 'Kirim berkas pajak',
            'description' => 'Upload PDF sebelum sore',
            'due_date' => Carbon::today()->toDateString(),
            'priority' => 'high',
        ]);
        $res->assertCreated()->assertJsonPath('task.title', 'Kirim berkas pajak');
        $taskId = $res->json('task.id');

        // Index
        $this->getJson('/api/v1/tasks')
            ->assertOk()
            ->assertJsonPath('summary.total', 1)
            ->assertJsonPath('summary.pending', 1)
            ->assertJsonPath('summary.completed', 0);

        // Toggle complete
        $this->postJson("/api/v1/tasks/{$taskId}/toggle")
            ->assertOk()
            ->assertJsonPath('task.is_completed', true);

        // Update to 4 days ahead -> automatically resolves to low priority
        $this->putJson("/api/v1/tasks/{$taskId}", [
            'title' => 'Kirim berkas pajak (revisi)',
            'due_date' => Carbon::today()->addDays(4)->toDateString(),
        ])->assertOk()->assertJsonPath('task.priority', 'low');

        // Verify GET /api/v1/tasks dynamically resolves stale priority based on due_date distance
        Task::where('id', $taskId)->update([
            'due_date' => Carbon::tomorrow()->toDateString(),
            'priority' => 'low',
        ]);
        $this->getJson('/api/v1/tasks')
            ->assertOk()
            ->assertJsonPath('tasks.0.priority', 'medium');

        // Delete
        $this->deleteJson("/api/v1/tasks/{$taskId}")->assertOk();
        $this->assertDatabaseMissing('tasks', ['id' => $taskId]);
    }

    public function test_user_cannot_access_other_users_task(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $task = Task::create([
            'user_id' => $owner->id,
            'title' => 'Secret Task',
            'priority' => 'low',
            'is_completed' => false,
        ]);

        Sanctum::actingAs($other);

        $this->postJson("/api/v1/tasks/{$task->id}/toggle")->assertForbidden();
        $this->deleteJson("/api/v1/tasks/{$task->id}")->assertForbidden();
    }
}
