import { create } from 'zustand'
import { goalService } from '../services/goalService'

const useGoalStore = create((set) => ({
  goals: [],
  isLoading: false,
  error: null,

  fetchGoals: async () => {
    set({ isLoading: true, error: null })
    try {
      const data = await goalService.getAll()
      set({ goals: data, isLoading: false })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Gagal memuat tujuan', isLoading: false })
    }
  },

  addGoal: async (data) => {
    const result = await goalService.create(data)
    set((state) => ({
      goals: [result, ...state.goals],
    }))
    return result
  },

  updateGoal: async (id, data) => {
    const result = await goalService.update(id, data)
    set((state) => ({
      goals: state.goals.map((g) => (g.id === id ? { ...g, ...result } : g)),
    }))
    return result
  },

  deleteGoal: async (id) => {
    await goalService.delete(id)
    set((state) => ({
      goals: state.goals.filter((g) => g.id !== id),
    }))
  },

  clearError: () => set({ error: null }),
}))

export default useGoalStore
