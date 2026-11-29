<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StatsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function __construct(
        protected StatsService $statsService
    ) {}

    /**
     * Return habit & task statistics payload.
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->statsService->getStatsData($request->user())
        );
    }
}
