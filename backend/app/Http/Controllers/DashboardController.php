<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    /**
     * Return dashboard data:
     * - balance
     * - monthly_income
     * - monthly_expense
     * - chart_data (last 6 months income/expense)
     * - recent_transactions (5 latest)
     * - goals with percentage
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $now = Carbon::now();
        $currentMonth = $now->month;
        $currentYear = $now->year;

        // Monthly income & expense for current month
        $monthlyIncome = $user->transactions()
            ->where('type', 'income')
            ->whereMonth('date', $currentMonth)
            ->whereYear('date', $currentYear)
            ->sum('amount');

        $monthlyExpense = $user->transactions()
            ->where('type', 'expense')
            ->whereMonth('date', $currentMonth)
            ->whereYear('date', $currentYear)
            ->sum('amount');

        // Chart data: income & expense per month for last 6 months
        $chartData = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = $now->copy()->subMonths($i);
            $month = $date->month;
            $year = $date->year;

            $income = $user->transactions()
                ->where('type', 'income')
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->sum('amount');

            $expense = $user->transactions()
                ->where('type', 'expense')
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->sum('amount');

            $chartData[] = [
                'month' => $date->format('M Y'),
                'income' => (float) $income,
                'expense' => (float) $expense,
            ];
        }

        // Recent 5 transactions
        $recentTransactions = $user->transactions()
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        // Goals with percentage
        $goals = $user->goals->map(function ($goal) {
            $goal->percentage = $goal->target_amount > 0
                ? round(($goal->current_amount / $goal->target_amount) * 100, 2)
                : 0;
            return $goal;
        });

        return response()->json([
            'balance' => (float) $user->balance,
            'monthly_income' => (float) $monthlyIncome,
            'monthly_expense' => (float) $monthlyExpense,
            'chart_data' => $chartData,
            'recent_transactions' => $recentTransactions,
            'goals' => $goals,
        ]);
    }
}
