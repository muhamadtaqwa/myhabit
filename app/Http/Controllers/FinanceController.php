<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Models\Transaction;
use App\Services\FinanceService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinanceController extends Controller
{
    public function __construct(
        protected FinanceService $financeService
    ) {}

    /**
     * Display the personal finance overview and transactions list.
     */
    public function index(Request $request): Response
    {
        $month = $request->input('month');
        $type = $request->input('type', 'all');

        return Inertia::render(
            'Finance/Index',
            $this->financeService->getFinanceData($request->user(), $month, $type)
        );
    }

    /**
     * Store a newly recorded transaction.
     */
    public function store(StoreTransactionRequest $request): RedirectResponse
    {
        $this->financeService->createTransaction($request->user(), $request->validated());

        return redirect()->back()->with('success', 'Catatan keuangan berhasil ditambahkan.');
    }

    /**
     * Update an existing transaction.
     */
    public function update(UpdateTransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $this->authorizeTransaction($transaction, $request->user());

        $data = $request->validated();
        if (empty($data['category'])) {
            $data['category'] = $transaction->category ?: 'Lainnya';
        }

        $transaction->update($data);

        return redirect()->back()->with('success', 'Catatan keuangan berhasil diperbarui.');
    }

    /**
     * Delete a transaction.
     */
    public function destroy(Request $request, Transaction $transaction): RedirectResponse
    {
        $this->authorizeTransaction($transaction, $request->user());

        $transaction->delete();

        return redirect()->back()->with('success', 'Catatan keuangan berhasil dihapus.');
    }

    protected function authorizeTransaction(Transaction $transaction, $user): void
    {
        if ($transaction->user_id !== $user->id) {
            abort(403);
        }
    }
}
