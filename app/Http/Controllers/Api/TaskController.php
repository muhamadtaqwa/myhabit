<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(
        protected TaskService $taskService
    ) {}

    /**
     * Return user's task list and summary counts.
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->taskService->getTasksData($request->user())
        );
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'due_date' => ['nullable', 'date'],
            'priority' => ['nullable', 'in:low,medium,high'],
        ]);

        $task = $this->taskService->createTask($request->user(), $validated);

        return response()->json([
            'message' => 'Tugas berhasil ditambahkan.',
            'task' => $task,
        ], 201);
    }

    /**
     * Update an existing task.
     */
    public function update(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTask($task, $request->user());

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'due_date' => ['nullable', 'date'],
            'priority' => ['nullable', 'in:low,medium,high'],
        ]);

        $updated = $this->taskService->updateTask($task, $validated);

        return response()->json([
            'message' => 'Tugas berhasil diperbarui.',
            'task' => $updated,
        ]);
    }

    /**
     * Toggle task completion state.
     */
    public function toggle(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTask($task, $request->user());

        $updatedTask = $this->taskService->toggleTask($task);

        return response()->json([
            'message' => $updatedTask->is_completed ? 'Tugas selesai.' : 'Tugas dibuka kembali.',
            'task' => $updatedTask,
        ]);
    }

    /**
     * Delete a task.
     */
    public function destroy(Request $request, Task $task): JsonResponse
    {
        $this->authorizeTask($task, $request->user());

        $task->delete();

        return response()->json([
            'message' => 'Tugas berhasil dihapus.',
        ]);
    }

    protected function authorizeTask(Task $task, $user): void
    {
        if ($task->user_id !== $user->id) {
            abort(403, 'Unauthorized.');
        }
    }
}
