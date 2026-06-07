import { create } from 'zustand'
import { transactionService } from '../services/transactionService'

const useTransactionStore = create((set) => ({
  transactions: [],
  isLoading: false,
  error: null,

  fetchTransactions: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const data = await transactionService.getAll(params)
      set({ transactions: data, isLoading: false })
    } catch (error) {
      set({ error: error.response?.data?.message || 'Gagal memuat transaksi', isLoading: false })
    }
  },

  addTransaction: async (data) => {
    const result = await transactionService.create(data)
    set((state) => ({
      transactions: [result, ...state.transactions],
    }))
    return result
  },

  updateTransaction: async (id, data) => {
    const result = await transactionService.update(id, data)
    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === id ? result : t)),
    }))
    return result
  },

  deleteTransaction: async (id) => {
    await transactionService.delete(id)
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }))
  },

  clearError: () => set({ error: null }),
}))

export default useTransactionStore
