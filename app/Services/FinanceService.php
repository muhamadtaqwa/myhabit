<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;

class FinanceService
{
    public const EXPENSE_CATEGORIES = [
        ['name' => 'Makanan & Minuman', 'color' => '#f59e0b', 'icon' => 'Utensils'],
        ['name' => 'Transportasi', 'color' => '#0284c7', 'icon' => 'Bike'],
        ['name' => 'Belanja', 'color' => '#ec4899', 'icon' => 'ShoppingBag'],
        ['name' => 'Tagihan & Utilitas', 'color' => '#ef4444', 'icon' => 'Zap'],
        ['name' => 'Kesehatan', 'color' => '#10b981', 'icon' => 'HeartPulse'],
        ['name' => 'Hiburan', 'color' => '#8b5cf6', 'icon' => 'Sparkles'],
        ['name' => 'Pendidikan', 'color' => '#3b82f6', 'icon' => 'BookOpen'],
        ['name' => 'Sedekah & Sosial', 'color' => '#14b8a6', 'icon' => 'Heart'],
        ['name' => 'Lainnya', 'color' => '#64748b', 'icon' => 'Wallet'],
    ];

    public const INCOME_CATEGORIES = [
        ['name' => 'Gaji', 'color' => '#10b981', 'icon' => 'Briefcase'],
        ['name' => 'Usaha & Freelance', 'color' => '#0284c7', 'icon' => 'Laptop'],
        ['name' => 'Bonus & Hadiah', 'color' => '#f59e0b', 'icon' => 'Sparkles'],
        ['name' => 'Investasi', 'color' => '#8b5cf6', 'icon' => 'TrendingUp'],
        ['name' => 'Lainnya', 'color' => '#64748b', 'icon' => 'Wallet'],
    ];

    /**
     * Return monthly finance overview, category breakdown, and transaction list.
     */
    public function getFinanceData(
        User $user,
        ?string $month = null,
        ?string $type = 'all'
    ): array {
        try {
            $parsedMonth = $month && preg_match('/^\d{4}-\d{2}$/', $month)
                ? Carbon::createFromFormat('Y-m', $month)->startOfMonth()
                : Carbon::today()->startOfMonth();
        } catch (\Throwable) {
            $parsedMonth = Carbon::today()->startOfMonth();
        }

        $selectedMonth = $parsedMonth->format('Y-m');
        $monthStart = $parsedMonth->copy()->startOfMonth()->toDateString();
        $monthEnd = $parsedMonth->copy()->endOfMonth()->toDateString();

        // 1. All-time cumulative balance in 1 aggregate query
        $allTimeAgg = Transaction::toBase()
            ->where('user_id', $user->id)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense
            ")
            ->first();

        $allTimeIncome = (int) ($allTimeAgg->total_income ?? 0);
        $allTimeExpense = (int) ($allTimeAgg->total_expense ?? 0);
        $currentBalance = $allTimeIncome - $allTimeExpense;

        // 2. Selected month income & expense in 1 aggregate query
        $monthAgg = Transaction::toBase()
            ->where('user_id', $user->id)
            ->whereBetween('transaction_date', [$monthStart, $monthEnd])
            ->selectRaw("
                COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as month_income,
                COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as month_expense
            ")
            ->first();

        $monthIncome = (int) ($monthAgg->month_income ?? 0);
        $monthExpense = (int) ($monthAgg->month_expense ?? 0);

        // 3. Expense breakdown by category for selected month
        $categoryColors = collect(self::EXPENSE_CATEGORIES)
            ->merge(self::INCOME_CATEGORIES)
            ->pluck('color', 'name')
            ->all();

        $breakdownRows = Transaction::toBase()
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereBetween('transaction_date', [$monthStart, $monthEnd])
            ->selectRaw('category, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('category')
            ->orderByDesc('total')
            ->get();

        $categoryBreakdown = $breakdownRows->map(function ($row) use ($monthExpense, $categoryColors) {
            $total = (int) $row->total;
            return [
                'category' => $row->category,
                'total' => $total,
                'count' => (int) $row->count,
                'percentage' => $monthExpense > 0 ? (int) round(($total / $monthExpense) * 100) : 0,
                'color' => $categoryColors[$row->category] ?? '#64748b',
            ];
        })->values();

        // 4. Transactions list for selected month (with optional type filter)
        $query = Transaction::where('user_id', $user->id)
            ->whereBetween('transaction_date', [$monthStart, $monthEnd]);

        if (in_array($type, ['income', 'expense'], true)) {
            $query->where('type', $type);
        }

        $transactions = $query
            ->orderBy('transaction_date', 'desc')
            ->orderBy('id', 'desc')
            ->get();

        return [
            'transactions' => $transactions,
            'selectedMonth' => $selectedMonth,
            'monthLabel' => $parsedMonth->locale('id')->isoFormat('MMMM YYYY'),
            'activeType' => in_array($type, ['income', 'expense'], true) ? $type : 'all',
            'summary' => [
                'balance' => $currentBalance,
                'all_time_income' => $allTimeIncome,
                'all_time_expense' => $allTimeExpense,
                'month_income' => $monthIncome,
                'month_expense' => $monthExpense,
                'month_net' => $monthIncome - $monthExpense,
            ],
            'categoryBreakdown' => $categoryBreakdown,
            'categories' => [
                'expense' => self::EXPENSE_CATEGORIES,
                'income' => self::INCOME_CATEGORIES,
            ],
        ];
    }

    /**
     * Store a new transaction for the given user.
     */
    public function createTransaction(User $user, array $data): Transaction
    {
        return $user->transactions()->create([
            'type' => $data['type'],
            'amount' => (int) $data['amount'],
            'category' => ! empty($data['category']) ? $data['category'] : 'Lainnya',
            'title' => $data['title'],
            'notes' => $data['notes'] ?? null,
            'transaction_date' => $data['transaction_date'] ?? Carbon::today()->toDateString(),
        ]);
    }
}
