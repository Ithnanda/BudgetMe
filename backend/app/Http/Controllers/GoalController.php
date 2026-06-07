<?php

namespace App\Http\Controllers;

use App\Models\Goal;
use Illuminate\Http\Request;

class GoalController extends Controller
{
    /**
     * Display a listing of goals for the authenticated user.
     */
    public function index(Request $request)
    {
        $goals = $request->user()->goals()
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($goal) {
                $goal->percentage = $goal->target_amount > 0
                    ? round(($goal->current_amount / $goal->target_amount) * 100, 2)
                    : 0;
                return $goal;
            });

        return response()->json($goals);
    }

    /**
     * Store a newly created goal.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_amount' => 'required|numeric|min:0.01',
            'deadline' => 'nullable|date',
        ]);

        $goal = $request->user()->goals()->create($validated);

        return response()->json($goal, 201);
    }

    /**
     * Update the specified goal.
     * Automatically sets is_achieved = true if current_amount >= target_amount.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'target_amount' => 'sometimes|required|numeric|min:0.01',
            'current_amount' => 'sometimes|required|numeric|min:0',
            'deadline' => 'nullable|date',
        ]);

        $goal = $request->user()->goals()->findOrFail($id);
        $goal->update($validated);

        // Auto-set is_achieved when current_amount >= target_amount
        $currentAmount = $goal->current_amount;
        $targetAmount = $goal->target_amount;

        if ($currentAmount >= $targetAmount) {
            $goal->is_achieved = true;
        } else {
            $goal->is_achieved = false;
        }
        $goal->save();

        return response()->json($goal);
    }

    /**
     * Remove the specified goal.
     */
    public function destroy(Request $request, $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $goal->delete();

        return response()->json(['message' => 'Goal deleted successfully']);
    }
}
