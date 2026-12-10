<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;

class FinanceService
{
    /**
     * Return monthly finance overview and transaction list.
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

        // 3. Transactions list for selected month (with optional type filter)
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
