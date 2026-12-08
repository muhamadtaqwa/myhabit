<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Models\Transaction;
use App\Services\FinanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FinanceController extends Controller
{
    public function __construct(
        protected FinanceService $financeService
    ) {}

    /**
     * Return monthly finance summary, breakdown, and transaction list.
     */
    public function index(Request $request): JsonResponse
    {
        $month = $request->input('month');
        $type = $request->input('type', 'all');

        return response()->json(
            $this->financeService->getFinanceData($request->user(), $month, $type)
        );
    }

    /**
     * Store a newly recorded transaction.
     */
    public function store(StoreTransactionRequest $request): JsonResponse
    {
        $transaction = $this->financeService->createTransaction(
            $request->user(),
            $request->validated()
        );

        return response()->json([
            'message' => 'Catatan keuangan berhasil ditambahkan.',
            'transaction' => $transaction,
        ], 201);
    }

    /**
     * Update an existing transaction.
     */
    public function update(UpdateTransactionRequest $request, Transaction $transaction): JsonResponse
    {
        $this->authorizeTransaction($transaction, $request->user());

        $data = $request->validated();
        if (empty($data['category'])) {
            $data['category'] = $transaction->category ?: 'Lainnya';
        }

        $transaction->update($data);

        return response()->json([
            'message' => 'Catatan keuangan berhasil diperbarui.',
            'transaction' => $transaction->fresh(),
        ]);
    }

    /**
     * Delete a transaction.
     */
    public function destroy(Request $request, Transaction $transaction): JsonResponse
    {
        $this->authorizeTransaction($transaction, $request->user());

        $transaction->delete();

        return response()->json([
            'message' => 'Catatan keuangan berhasil dihapus.',
        ]);
    }

    protected function authorizeTransaction(Transaction $transaction, $user): void
    {
        if ($transaction->user_id !== $user->id) {
            abort(403, 'Unauthorized.');
        }
    }
}
