import { useCallback } from 'react'
import useTransactionStore from '../store/transactionStore'

/**
 * Custom hook for transaction state & actions.
 * Wraps transactionStore and memoizes fetch calls.
 */
export function useTransaction() {
  const transactions = useTransactionStore((s) => s.transactions)
  const isLoading = useTransactionStore((s) => s.isLoading)
  const error = useTransactionStore((s) => s.error)
  const fetchTransactions = useTransactionStore((s) => s.fetchTransactions)
  const addTransaction = useTransactionStore((s) => s.addTransaction)
  const updateTransaction = useTransactionStore((s) => s.updateTransaction)
  const deleteTransaction = useTransactionStore((s) => s.deleteTransaction)
  const clearError = useTransactionStore((s) => s.clearError)

  const fetch = useCallback((params) => fetchTransactions(params), [fetchTransactions])

  return {
    transactions,
    isLoading,
    error,
    fetchTransactions: fetch,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearError,
  }
}

export default useTransaction
