<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    /**
     * Display a listing of transactions for the authenticated user.
     * Supports filtering by month, year, and type.
     */
    public function index(Request $request)
    {
        $query = $request->user()->transactions()->orderBy('date', 'desc');

        if ($request->has('month')) {
            $query->whereMonth('date', $request->month);
        }

        if ($request->has('year')) {
            $query->whereYear('date', $request->year);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $transactions = $query->get();

        return response()->json($transactions);
    }

    /**
     * Store a newly created transaction.
     * Updates user balance accordingly.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:income,expense',
            'category' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
            'date' => 'required|date',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $transaction = $request->user()->transactions()->create($validated);

            $user = $request->user();
            if ($validated['type'] === 'income') {
                $user->balance += $validated['amount'];
            } else {
                $user->balance -= $validated['amount'];
            }
            $user->save();

            return response()->json($transaction, 201);
        });
    }

    /**
     * Display the specified transaction.
     */
    public function show(Request $request, $id)
    {
        $transaction = $request->user()->transactions()->findOrFail($id);

        return response()->json($transaction);
    }

    /**
     * Update the specified transaction.
     * Adjusts user balance based on amount/type changes.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'type' => 'required|in:income,expense',
            'category' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:255',
            'date' => 'required|date',
        ]);

        return DB::transaction(function () use ($request, $validated, $id) {
            $transaction = $request->user()->transactions()->findOrFail($id);
            $user = $request->user();

            // Reverse the old transaction effect on balance
            if ($transaction->type === 'income') {
                $user->balance -= $transaction->amount;
            } else {
                $user->balance += $transaction->amount;
            }

            // Apply the new transaction effect on balance
            if ($validated['type'] === 'income') {
                $user->balance += $validated['amount'];
            } else {
                $user->balance -= $validated['amount'];
            }

            $user->save();
            $transaction->update($validated);

            return response()->json($transaction);
        });
    }

    /**
     * Remove the specified transaction.
     * Reverses the balance effect.
     */
    public function destroy(Request $request, $id)
    {
        return DB::transaction(function () use ($request, $id) {
            $transaction = $request->user()->transactions()->findOrFail($id);
            $user = $request->user();

            // Reverse the transaction effect on balance
            if ($transaction->type === 'income') {
                $user->balance -= $transaction->amount;
            } else {
                $user->balance += $transaction->amount;
            }

            $user->save();
            $transaction->delete();

            return response()->json(['message' => 'Transaction deleted successfully']);
        });
    }
}
