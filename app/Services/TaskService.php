<?php

namespace App\Services;

use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class TaskService
{
    /**
     * Resolve task priority automatically from due_date distance relative to today:
     * - Today or overdue (<= 0 days): high
     * - Tomorrow (1 day): medium
     * - 2+ days ahead or no due date: low
     */
    public function resolvePriorityForDueDate(?string $dueDate): string
    {
        if (!$dueDate) {
            return 'low';
        }

        try {
            $target = Carbon::parse($dueDate)->startOfDay();
        } catch (\Throwable) {
            return 'low';
        }

        $diffDays = (int) Carbon::today()->diffInDays($target, false);

        if ($diffDays <= 0) {
            return 'high';
        }

        if ($diffDays === 1) {
            return 'medium';
        }

        return 'low';
    }

    /**
     * Get user's ordered tasks (by completion then nearest due date) and completion summary.
     */
    public function getTasksData(User $user): array
    {
        $tasks = Task::where('user_id', $user->id)
            ->orderBy('is_completed', 'asc')
            ->orderByRaw('CASE WHEN due_date IS NULL THEN 1 ELSE 0 END ASC')
            ->orderBy('due_date', 'asc')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function (Task $task) {
                $dueDateStr = $task->due_date ? $task->due_date->toDateString() : null;
                $task->priority = $this->resolvePriorityForDueDate($dueDateStr);

                return $task;
            });

        $pendingCount = $tasks->where('is_completed', false)->count();
        $completedCount = $tasks->where('is_completed', true)->count();

        return [
            'tasks' => $tasks->values(),
            'summary' => [
                'total' => $tasks->count(),
                'pending' => $pendingCount,
                'completed' => $completedCount,
            ],
        ];
    }

    /**
     * Create a new task with automatic priority derived from due_date.
     */
    public function createTask(User $user, array $data): Task
    {
        $dueDate = $data['due_date'] ?? Carbon::today()->toDateString();

        return $user->tasks()->create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'due_date' => $dueDate,
            'priority' => $this->resolvePriorityForDueDate($dueDate),
            'is_completed' => false,
        ]);
    }

    /**
     * Update an existing task and recalculate priority from its due_date.
     */
    public function updateTask(Task $task, array $data): Task
    {
        $dueDate = array_key_exists('due_date', $data) && $data['due_date']
            ? $data['due_date']
            : ($task->due_date ? $task->due_date->toDateString() : Carbon::today()->toDateString());

        $task->update([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'due_date' => $dueDate,
            'priority' => $this->resolvePriorityForDueDate($dueDate),
        ]);

        return $task->fresh();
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

        $fresh = $task->fresh();
        $fresh->priority = $this->resolvePriorityForDueDate(
            $fresh->due_date ? $fresh->due_date->toDateString() : null
        );

        return $fresh;
    }
}
