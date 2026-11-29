<?php

namespace App\Http\Controllers;

use App\Services\StatsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StatsController extends Controller
{
    public function __construct(
        protected StatsService $statsService
    ) {}

    public function index(Request $request): Response
    {
        return Inertia::render(
            'Stats',
            $this->statsService->getStatsData($request->user())
        );
    }
}
