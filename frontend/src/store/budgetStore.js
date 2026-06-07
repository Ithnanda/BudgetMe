import { create } from 'zustand'
import { budgetService } from '../services/budgetService'

const useBudgetStore = create((set) => ({
  budgets: [],
  isLoading: false,
  error: null,

  fetchBudgets: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const data = await budgetService.getAll(params)
      set({ budgets: data, isLoading: false })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Gagal memuat anggaran', isLoading: false })
    }
  },

  addBudget: async (data) => {
    const result = await budgetService.create(data)
    set((state) => ({
      budgets: [...state.budgets, result],
    }))
    return result
  },

  updateBudget: async (id, data) => {
    const result = await budgetService.update(id, data)
    set((state) => ({
      budgets: state.budgets.map((b) => (b.id === id ? { ...b, ...result } : b)),
    }))
    return result
  },

  deleteBudget: async (id) => {
    await budgetService.delete(id)
    set((state) => ({
      budgets: state.budgets.filter((b) => b.id !== id),
    }))
  },

  clearError: () => set({ error: null }),
}))

export default useBudgetStore
