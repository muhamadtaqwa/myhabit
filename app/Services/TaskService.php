<?php

namespace App\Services;

use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class TaskService
{
    /**
     * Get user's ordered tasks and completion summary.
     */
    public function getTasksData(User $user): array
    {
        $tasks = Task::where('user_id', $user->id)
            ->orderBy('is_completed', 'asc')
            ->orderByRaw("CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END")
            ->orderBy('due_date', 'asc')
            ->orderBy('created_at', 'desc')
            ->get();

        $pendingCount = $tasks->where('is_completed', false)->count();
        $completedCount = $tasks->where('is_completed', true)->count();

        return [
            'tasks' => $tasks,
            'summary' => [
                'total' => $tasks->count(),
                'pending' => $pendingCount,
                'completed' => $completedCount,
            ],
        ];
    }

    /**
     * Create a new task for the user.
     */
    public function createTask(User $user, array $data): Task
    {
        return $user->tasks()->create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'due_date' => $data['due_date'] ?? Carbon::today()->toDateString(),
            'priority' => $data['priority'],
            'is_completed' => false,
        ]);
    }

    /**
     * Toggle completion status of a task.
     */
    public function toggleTask(Task $task): Task
    {
        $newStatus = !$task->is_completed;
        $task->update([
            'is_completed' => $newStatus,
            'completed_at' => $newStatus ? now() : null,
        ]);

        return $task->fresh();
    }
}
