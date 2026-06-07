<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class BudgetController extends Controller
{
    /**
     * Display budgets for the current month with spent amounts.
     */
    public function index(Request $request)
    {
        $now = Carbon::now();
        $month = $request->get('month', $now->month);
        $year = $request->get('year', $now->year);

        $budgets = $request->user()->budgets()
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        // Calculate spent amount per category from expense transactions
        $budgets->transform(function ($budget) use ($request, $month, $year) {
            $spentAmount = $request->user()->transactions()
                ->where('type', 'expense')
                ->where('category', $budget->category)
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->sum('amount');

            $budget->spent_amount = (float) $spentAmount;
            $budget->remaining = (float) ($budget->limit_amount - $spentAmount);
            $budget->percentage = $budget->limit_amount > 0
                ? round(($spentAmount / $budget->limit_amount) * 100, 2)
                : 0;

            return $budget;
        });

        return response()->json($budgets);
    }

    /**
     * Store a newly created budget.
     * Rejects if a budget for the same category already exists in the same month/year.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category' => 'required|string|max:255',
            'limit_amount' => 'required|numeric|min:0.01',
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2000',
        ]);

        // Check for duplicate budget in same month/year/category
        $exists = $request->user()->budgets()
            ->where('category', $validated['category'])
            ->where('month', $validated['month'])
            ->where('year', $validated['year'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Budget for this category already exists in the selected month.',
            ], 422);
        }

        $budget = $request->user()->budgets()->create($validated);

        return response()->json($budget, 201);
    }

    /**
     * Update the specified budget (only limit_amount).
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'limit_amount' => 'required|numeric|min:0.01',
        ]);

        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->update(['limit_amount' => $validated['limit_amount']]);

        return response()->json($budget);
    }

    /**
     * Remove the specified budget.
     */
    public function destroy(Request $request, $id)
    {
        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->delete();

        return response()->json(['message' => 'Budget deleted successfully']);
    }
}
