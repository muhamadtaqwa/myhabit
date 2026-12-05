<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Services\TaskService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function __construct(
        protected TaskService $taskService
    ) {}

    /**
     * Display the task list.
     */
    public function index(Request $request): Response
    {
        return Inertia::render(
            'Tasks/Index',
            $this->taskService->getTasksData($request->user())
        );
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'due_date' => ['nullable', 'date'],
            'priority' => ['nullable', 'in:low,medium,high'],
        ]);

        $this->taskService->createTask($request->user(), $validated);

        return redirect()->back()->with('success', 'Tugas berhasil ditambahkan.');
    }

    /**
     * Update the specified task.
     */
    public function update(Request $request, Task $task): RedirectResponse
    {
        $this->authorizeTask($task, $request->user());

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:500'],
            'due_date' => ['nullable', 'date'],
            'priority' => ['nullable', 'in:low,medium,high'],
        ]);

        $this->taskService->updateTask($task, $validated);

        return redirect()->back()->with('success', 'Tugas berhasil diperbarui.');
    }

    /**
     * Toggle the completion status of a task.
     */
    public function toggle(Request $request, Task $task): RedirectResponse
    {
        $this->authorizeTask($task, $request->user());

        $this->taskService->toggleTask($task);

        return redirect()->back();
    }

    /**
     * Remove the specified task.
     */
    public function destroy(Request $request, Task $task): RedirectResponse
    {
        $this->authorizeTask($task, $request->user());

        $task->delete();

        return redirect()->back()->with('success', 'Tugas berhasil dihapus.');
    }

    protected function authorizeTask(Task $task, $user): void
    {
        if ($task->user_id !== $user->id) {
            abort(403);
        }
    }
}
