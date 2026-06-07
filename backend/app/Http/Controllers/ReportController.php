<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ReportController extends Controller
{
    /**
     * Monthly report: total income, expense, and net for a given month/year.
     */
    public function monthly(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2000',
        ]);

        $month = $request->month;
        $year = $request->year;
        $user = $request->user();

        $totalIncome = $user->transactions()
            ->where('type', 'income')
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->sum('amount');

        $totalExpense = $user->transactions()
            ->where('type', 'expense')
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->sum('amount');

        return response()->json([
            'month' => $month,
            'year' => $year,
            'total_income' => (float) $totalIncome,
            'total_expense' => (float) $totalExpense,
            'net' => (float) ($totalIncome - $totalExpense),
        ]);
    }

    /**
     * Category breakdown: income/expense grouped by category for a given month/year.
     */
    public function category(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2000',
        ]);

        $month = $request->month;
        $year = $request->year;
        $user = $request->user();

        $categories = $user->transactions()
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->selectRaw('category, type, SUM(amount) as total')
            ->groupBy('category', 'type')
            ->get();

        return response()->json([
            'month' => $month,
            'year' => $year,
            'categories' => $categories,
        ]);
    }
}
