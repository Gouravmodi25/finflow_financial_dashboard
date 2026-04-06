import React, { useEffect, useState } from 'react'
import {
  Search, Plus, Edit2, Trash2, ChevronUp, ChevronDown,
  X, Check, TrendingUp, TrendingDown, Lock, Filter,
  Download, FileText, FileJson, Layers, Calendar, Tag,
  ChevronRight, BarChart2
} from 'lucide-react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { useTransactions } from '../context/TransactionContext'
import { useAuth } from '../context/AuthContext'
import { exportCSV, exportJSON } from '../services/exportUtils'
import toast from 'react-hot-toast'

const CATEGORIES = [
  'Food & Dining','Shopping','Transport','Entertainment',
  'Healthcare','Utilities','Housing','Education','Travel',
  'Salary','Freelance','Investment','Other',
]
const INCOME_CATS = ['Salary','Freelance','Investment','Other']
const EXPENSE_CATS = CATEGORIES.filter(c => !['Salary','Freelance','Investment'].includes(c))
const GROUP_OPTIONS = [
  { value: 'none', label: 'None', icon: Layers },
  { value: 'month', label: 'Month', icon: Calendar },
  { value: 'category', label: 'Category', icon: Tag },
  { value: 'type', label: 'Type', icon: BarChart2 },
]

function fmt(n) { return `₹${Number(n).toLocaleString('en-IN')}` }
const EMPTY = { title: '', amount: '', type: 'expense', category: 'Food & Dining', date: format(new Date(), 'yyyy-MM-dd'), note: '' }

function Modal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || EMPTY)
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (open) setForm(initial || EMPTY) }, [open, initial])
  const cats = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS
  const submit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.amount) return toast.error('Fill in required fields')
    if (parseFloat(form.amount) <= 0) return toast.error('Enter a valid amount')
    setSaving(true)
    try { await onSave(form); onClose() }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl p-6 animate-scale-in shadow-2xl" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
            {initial?._id ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}><X size={17} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex rounded-xl overflow-hidden p-1" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}>
            {['expense','income'].map(t => (
              <button key={t} type="button"
                onClick={() => setForm(p => ({ ...p, type: t, category: t === 'income' ? 'Salary' : 'Food & Dining' }))}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize ${form.type === t ? (t === 'income' ? 'bg-green-500 text-white shadow-md shadow-green-500/20' : 'bg-red-500 text-white') : ''}`}
                style={form.type !== t ? { color: 'var(--text-muted)' } : {}}>{t}</button>
            ))}
          </div>
          <div>
            <label className="label">Title *</label>
            <input className="input" placeholder="e.g. Monthly Salary" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹) *</label>
              <input type="number" min="0" step="1" className="input" placeholder="0" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Category *</label>
            <select className="select w-full" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Note (optional)</label>
            <textarea className="input resize-none" rows={2} placeholder="Any details..." value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check size={15} />}
              {initial?._id ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteDialog({ open, onClose, onConfirm, title }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl p-6 animate-scale-in shadow-2xl" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
        <h3 className="font-bold text-base mb-2" style={{ color: 'var(--text-primary)', fontFamily: 'Syne, sans-serif' }}>Delete Transaction?</h3>
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>"<span style={{ color: 'var(--text-primary)' }}>{title}</span>" will be permanently deleted.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} className="flex-1 bg-red-500 hover:bg-red-400 text-white font-medium py-2 px-4 rounded-xl transition-colors">Delete</button>
        </div>
      </div>
    </div>
  )
}

function ExportMenu({ transactions }) {
  const [open, setOpen] = useState(false)
  const doExport = (type) => {
    if (!transactions.length) return toast.error('No transactions to export')
    if (type === 'csv') { exportCSV(transactions); toast.success('Exported as CSV!') }
    if (type === 'json') { exportJSON(transactions); toast.success('Exported as JSON!') }
    setOpen(false)
  }
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="btn-secondary flex items-center gap-2 text-sm">
        <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-44 rounded-xl shadow-xl z-20 overflow-hidden animate-scale-in" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
            {[
              { type: 'csv', icon: FileText, label: 'Export CSV', color: 'text-green-500' },
              { type: 'json', icon: FileJson, label: 'Export JSON', color: 'text-blue-500' },
            ].map(({ type, icon: Icon, label, color }) => (
              <button key={type} onClick={() => doExport(type)}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors text-left"
                style={{ color: 'var(--text-primary)', borderTop: type === 'json' ? '1px solid var(--border-color)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--input-bg)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Icon size={14} className={color} /> {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function Transactions() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { transactions, loading, filters, summary, updateFilters, resetFilters, createTransaction, updateTransaction, deleteTransaction } = useTransactions()
  const [modalOpen, setModalOpen] = useState(false)
  const [editTxn, setEditTxn] = useState(null)
  const [deleteTxn, setDeleteTxn] = useState(null)
  const [localSearch, setLocalSearch] = useState('')
  const [groupBy, setGroupBy] = useState('none')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [amountMin, setAmountMin] = useState('')
  const [amountMax, setAmountMax] = useState('')

  useEffect(() => {
    const t = setTimeout(() => updateFilters({ search: localSearch }), 400)
    return () => clearTimeout(t)
  }, [localSearch])

  const filtered = transactions.filter(t => {
    if (amountMin && t.amount < parseFloat(amountMin)) return false
    if (amountMax && t.amount > parseFloat(amountMax)) return false
    return true
  })

  const applyPreset = (preset) => {
    const now = new Date()
    if (preset === 'thisMonth') updateFilters({ startDate: format(startOfMonth(now), 'yyyy-MM-dd'), endDate: format(endOfMonth(now), 'yyyy-MM-dd') })
    else if (preset === 'last3') updateFilters({ startDate: format(new Date(now.getFullYear(), now.getMonth() - 2, 1), 'yyyy-MM-dd'), endDate: format(now, 'yyyy-MM-dd') })
    else if (preset === 'thisYear') updateFilters({ startDate: `${now.getFullYear()}-01-01`, endDate: `${now.getFullYear()}-12-31` })
  }

  const getGroupedRows = () => {
    if (groupBy === 'none') return [{ label: null, rows: filtered }]
    const groups = {}
    filtered.forEach(t => {
      let key = groupBy === 'month' ? format(new Date(t.date), 'MMMM yyyy')
        : groupBy === 'category' ? t.category
        : t.type.charAt(0).toUpperCase() + t.type.slice(1)
      if (!groups[key]) groups[key] = []
      groups[key].push(t)
    })
    return Object.entries(groups).map(([label, rows]) => ({
      label, rows, total: rows.reduce((s, r) => r.type === 'income' ? s + r.amount : s - r.amount, 0)
    }))
  }

  const handleSave = async (form) => {
    if (editTxn?._id) await updateTransaction(editTxn._id, form)
    else await createTransaction(form)
  }
  const handleEdit = (txn) => { setEditTxn({ ...txn, date: format(new Date(txn.date), 'yyyy-MM-dd') }); setModalOpen(true) }
  const toggleSort = (field) => updateFilters({ sortBy: field, sortOrder: filters.sortBy === field && filters.sortOrder === 'desc' ? 'asc' : 'desc' })
  const SortIcon = ({ field }) => filters.sortBy === field
    ? (filters.sortOrder === 'asc' ? <ChevronUp size={11} className="text-green-500" /> : <ChevronDown size={11} className="text-green-500" />)
    : <ChevronDown size={11} style={{ color: 'var(--text-muted)' }} />
  const handleReset = () => { resetFilters(); setLocalSearch(''); setAmountMin(''); setAmountMax(''); setGroupBy('none') }

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const groupedData = getGroupedRows()

  return (
    <div className="p-5 space-y-5 max-w-7xl mx-auto page-content">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="font-bold text-2xl" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Transactions</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{filtered.length} records shown</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ExportMenu transactions={filtered} />
          {isAdmin ? (
            <button onClick={() => { setEditTxn(null); setModalOpen(true) }} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Add Transaction
            </button>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <Lock size={13} /> Viewer Mode
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Shown Income', value: totalIncome, cls: 'text-green-500' },
          { label: 'Shown Expenses', value: totalExpense, cls: 'text-red-500' },
          { label: 'Net', value: totalIncome - totalExpense, cls: totalIncome - totalExpense >= 0 ? 'text-green-500' : 'text-red-500' },
        ].map(s => (
          <div key={s.label} className="card p-3 text-center animate-slide-up">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            <p className={`font-mono font-semibold mt-1 text-sm ${s.cls}`}>{fmt(s.value)}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <div className="flex-1 min-w-44 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input className="input pl-9" placeholder="Search transactions..." value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
          </div>
          <select className="select w-auto min-w-32" value={filters.type} onChange={e => updateFilters({ type: e.target.value })}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="select w-auto min-w-40" value={filters.category} onChange={e => updateFilters({ category: e.target.value })}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all"
            style={{ background: showAdvanced ? 'rgba(34,197,94,0.1)' : 'var(--input-bg)', border: showAdvanced ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)', color: showAdvanced ? '#22c55e' : 'var(--text-secondary)' }}>
            <Filter size={13} /> Advanced
          </button>
          <button onClick={handleReset} className="btn-secondary flex items-center gap-1.5 text-sm"><X size={13} /> Reset</button>
        </div>

        {showAdvanced && (
          <div className="pt-3 space-y-3 border-t animate-slide-up" style={{ borderColor: 'var(--border-color)' }}>
            {/* Date range */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Date:</span>
              <input type="date" className="input w-auto text-sm" value={filters.startDate} onChange={e => updateFilters({ startDate: e.target.value })} />
              <span style={{ color: 'var(--text-muted)' }}>→</span>
              <input type="date" className="input w-auto text-sm" value={filters.endDate} onChange={e => updateFilters({ endDate: e.target.value })} />
              <div className="flex gap-1.5">
                {[{ label: 'This Month', key: 'thisMonth' }, { label: 'Last 3M', key: 'last3' }, { label: 'This Year', key: 'thisYear' }].map(p => (
                  <button key={p.key} onClick={() => applyPreset(p.key)}
                    className="text-xs px-2.5 py-1.5 rounded-lg transition-colors"
                    style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#22c55e'; e.currentTarget.style.color = '#22c55e' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            {/* Amount + Group */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Amount:</span>
              <input type="number" className="input w-28 text-sm" placeholder="Min ₹" value={amountMin} onChange={e => setAmountMin(e.target.value)} />
              <span style={{ color: 'var(--text-muted)' }}>—</span>
              <input type="number" className="input w-28 text-sm" placeholder="Max ₹" value={amountMax} onChange={e => setAmountMax(e.target.value)} />
              <div className="flex gap-1.5 ml-1 flex-wrap">
                <span className="text-xs font-medium self-center" style={{ color: 'var(--text-muted)' }}>Group:</span>
                {GROUP_OPTIONS.map(g => (
                  <button key={g.value} onClick={() => setGroupBy(g.value)}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-all"
                    style={{ background: groupBy === g.value ? 'rgba(34,197,94,0.1)' : 'var(--input-bg)', border: groupBy === g.value ? '1px solid rgba(34,197,94,0.3)' : '1px solid var(--border-color)', color: groupBy === g.value ? '#22c55e' : 'var(--text-secondary)' }}>
                    <g.icon size={10} /> {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                {[
                  { label: 'Date', field: 'date', sortable: true, align: 'left', px: 'px-5' },
                  { label: 'Transaction', field: null, sortable: false, align: 'left', px: 'px-4' },
                  { label: 'Category', field: null, sortable: false, align: 'left', px: 'px-4' },
                  { label: 'Type', field: null, sortable: false, align: 'left', px: 'px-4' },
                  { label: 'Amount', field: 'amount', sortable: true, align: 'right', px: 'px-4' },
                  ...(isAdmin ? [{ label: 'Actions', field: null, sortable: false, align: 'right', px: 'px-5' }] : []),
                ].map(col => (
                  <th key={col.label} className={`${col.px} py-3 text-${col.align}`}>
                    {col.sortable ? (
                      <button onClick={() => toggleSort(col.field)}
                        className={`flex items-center gap-1 text-xs font-medium uppercase tracking-wider transition-colors ${col.align === 'right' ? 'ml-auto' : ''}`}
                        style={{ color: 'var(--text-muted)' }}>
                        {col.label} <SortIcon field={col.field} />
                      </button>
                    ) : (
                      <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{col.label}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(7)].map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    {[...Array(isAdmin ? 6 : 5)].map((_, j) => (
                      <td key={j} className="px-4 py-3.5"><div className="skeleton h-4 w-3/4" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center py-14">
                    <div className="flex flex-col items-center gap-3">
                      <Filter size={28} style={{ color: 'var(--border-color)' }} />
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No transactions found</p>
                      <button onClick={handleReset} className="text-green-500 text-xs hover:underline">Clear filters</button>
                    </div>
                  </td>
                </tr>
              ) : (
                groupedData.map((group, gi) => (
                  <React.Fragment key={gi}>
                    {group.label && (
                      <tr style={{ background: 'rgba(34,197,94,0.04)', borderBottom: '1px solid var(--border-color)' }}>
                        <td colSpan={isAdmin ? 6 : 5} className="px-5 py-2">
                          <div className="flex items-center gap-2">
                            <ChevronRight size={13} className="text-green-500" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-green-500">{group.label}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--input-bg)', color: 'var(--text-muted)' }}>{group.rows.length}</span>
                            <span className="ml-auto text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{fmt(Math.abs(group.total))}</span>
                          </div>
                        </td>
                      </tr>
                    )}
                    {group.rows.map(txn => (
                      <tr key={txn._id} className="table-row-hover group" style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td className="px-5 py-3.5 text-sm whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                          {format(new Date(txn.date), 'dd MMM yyyy')}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{txn.title}</p>
                          {txn.note && <p className="text-xs mt-0.5 truncate max-w-xs" style={{ color: 'var(--text-muted)' }}>{txn.note}</p>}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                            {txn.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={txn.type === 'income' ? 'badge-income' : 'badge-expense'}>
                            {txn.type === 'income' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            {txn.type}
                          </span>
                        </td>
                        <td className={`px-4 py-3.5 text-right font-mono font-semibold text-sm ${txn.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                          {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount)}
                        </td>
                        {isAdmin && (
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleEdit(txn)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'var(--input-bg)'; e.currentTarget.style.color = 'var(--text-primary)' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}>
                                <Edit2 size={13} />
                              </button>
                              <button onClick={() => setDeleteTxn(txn)} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#ef4444' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} initial={editTxn} />
      <DeleteDialog open={!!deleteTxn} onClose={() => setDeleteTxn(null)} onConfirm={async () => { await deleteTransaction(deleteTxn._id); setDeleteTxn(null) }} title={deleteTxn?.title} />
    </div>
  )
}
