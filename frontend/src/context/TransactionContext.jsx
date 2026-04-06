import React, { createContext, useContext, useState, useCallback } from 'react'
import { transactionAPI } from '../services/api'
import toast from 'react-hot-toast'

const TransactionContext = createContext(null)

const DEFAULT_FILTERS = {
  type: 'all',
  category: 'all',
  search: '',
  startDate: '',
  endDate: '',
  sortBy: 'date',
  sortOrder: 'desc',
}

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [summary, setSummary] = useState(null)

  const fetchTransactions = useCallback(async (overrideFilters) => {
    setLoading(true)
    try {
      const active = overrideFilters || filters
      const params = { ...active, limit: 200 }
      // Strip empty / 'all' values before sending to API
      Object.keys(params).forEach(k => {
        if (params[k] === '' || params[k] === 'all') delete params[k]
      })
      const res = await transactionAPI.getAll(params)
      setTransactions(res.data.transactions)
      setTotal(res.data.total)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [filters])

  const fetchSummary = useCallback(async () => {
    try {
      const res = await transactionAPI.getSummary({ year: new Date().getFullYear() })
      setSummary(res.data)
    } catch { /* silent */ }
  }, [])

  const createTransaction = async (data) => {
    const res = await transactionAPI.create(data)
    toast.success('Transaction added!')
    await Promise.all([fetchTransactions(), fetchSummary()])
    return res.data
  }

  const updateTransaction = async (id, data) => {
    const res = await transactionAPI.update(id, data)
    toast.success('Transaction updated!')
    await Promise.all([fetchTransactions(), fetchSummary()])
    return res.data
  }

  const deleteTransaction = async (id) => {
    await transactionAPI.delete(id)
    toast.success('Transaction deleted')
    setTransactions(prev => prev.filter(t => t._id !== id))
    await fetchSummary()
  }

  const updateFilters = (newFilters) => {
    const updated = { ...filters, ...newFilters }
    setFilters(updated)
    fetchTransactions(updated)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    fetchTransactions(DEFAULT_FILTERS)
  }

  return (
    <TransactionContext.Provider value={{
      transactions, total, loading, filters, summary,
      fetchTransactions, fetchSummary,
      createTransaction, updateTransaction, deleteTransaction,
      updateFilters, resetFilters,
    }}>
      {children}
    </TransactionContext.Provider>
  )
}

export const useTransactions = () => {
  const ctx = useContext(TransactionContext)
  if (!ctx) throw new Error('useTransactions must be within TransactionProvider')
  return ctx
}
