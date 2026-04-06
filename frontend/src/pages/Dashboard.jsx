import React, { useEffect, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { transactionAPI } from '../services/api'
import { useTransactions } from '../context/TransactionContext'
import { useAuth } from '../context/AuthContext'
import { format } from 'date-fns'

const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#84cc16','#f97316','#6366f1']

function fmt(n) {
  if (!n && n !== 0) return '₹0'
  if (Math.abs(n) >= 100000) return `₹${(n/100000).toFixed(1)}L`
  if (Math.abs(n) >= 1000) return `₹${(n/1000).toFixed(1)}K`
  return `₹${Number(n).toFixed(0)}`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p style={{ color: '#94a3b8', fontSize: 11, marginBottom: 6 }}>{label}</p>
      {payload.map((e, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: e.color }} />
          <span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>{e.name}:</span>
          <span style={{ color: '#f1f5f9', fontFamily: 'JetBrains Mono, monospace', fontWeight: 500 }}>{fmt(e.value)}</span>
        </div>
      ))}
    </div>
  )
}

function StatCard({ title, value, icon: Icon, bg, change, loading, delay = 0 }) {
  const isPositive = change >= 0
  return (
    <div className="card p-5 animate-slide-up hover:shadow-lg transition-all duration-300"
      style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shadow-lg`}>
          <Icon size={17} className="text-white" />
        </div>
        {change !== undefined && (
          <span className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-lg
            ${isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
            {isPositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{title}</p>
      {loading
        ? <div className="skeleton h-7 w-28 mt-2" />
        : <p className="text-2xl font-bold mt-1 animate-count" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
            {typeof value === 'string' ? value : fmt(value)}
          </p>
      }
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { summary, fetchSummary } = useTransactions()
  const [trends, setTrends] = useState([])
  const [categories, setCategories] = useState([])
  const [recentTxns, setRecentTxns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [t, c, r] = await Promise.all([
          transactionAPI.getMonthlyTrends({ months: 6 }),
          transactionAPI.getCategoryBreakdown({ type: 'expense', year: new Date().getFullYear() }),
          transactionAPI.getAll({ sortBy: 'date', sortOrder: 'desc', limit: 5 }),
        ])
        setTrends(t.data)
        const tot = c.data.reduce((s, x) => s + x.total, 0)
        setCategories(c.data.map(x => ({ ...x, percent: ((x.total / tot) * 100).toFixed(1) })))
        setRecentTxns(r.data.transactions)
        await fetchSummary()
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const axisStyle = { fill: 'var(--text-muted)', fontSize: 11 }
  const gridStyle = { stroke: 'var(--border-color)', strokeDasharray: '3 3' }

  return (
    <div className="p-5 space-y-5 max-w-7xl mx-auto page-content">
      {/* Header */}
      <div className="flex items-start justify-between animate-fade-in">
        <div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{greeting()},</p>
          <h1 className="font-bold text-2xl" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
            {user?.name} 👋
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Live Data</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Balance" value={summary?.totalBalance} icon={Wallet} bg="bg-green-500" loading={loading} delay={0} />
        <StatCard title="Total Income" value={summary?.totalIncome} icon={TrendingUp} bg="bg-blue-500" loading={loading} delay={50} />
        <StatCard title="Total Expenses" value={summary?.totalExpenses} icon={TrendingDown} bg="bg-red-500" loading={loading} delay={100} />
        <StatCard title="Savings Rate" value={`${summary?.savingsRate || 0}%`} icon={PiggyBank} bg="bg-violet-500" loading={loading} delay={150} />
      </div>

      {/* Main charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Area chart */}
        <div className="lg:col-span-2 card p-5 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-base" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Income vs Expenses</h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Last 6 months trend</p>
            </div>
            <div className="flex items-center gap-4">
              {[{ color: '#22c55e', label: 'Income' }, { color: '#ef4444', label: 'Expense' }].map(l => (
                <span key={l.label} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span style={{ width: 10, height: 3, background: l.color, borderRadius: 2, display: 'inline-block' }} />
                  {l.label}
                </span>
              ))}
            </div>
          </div>
          {loading ? <div className="skeleton h-52 w-full" /> : (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={trends} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} {...gridStyle} />
                <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="income" name="income" stroke="#22c55e" strokeWidth={2.5} fill="url(#ig)" dot={false} activeDot={{ r: 5, fill: '#22c55e' }} />
                <Area type="monotone" dataKey="expense" name="expense" stroke="#ef4444" strokeWidth={2.5} fill="url(#eg)" dot={false} activeDot={{ r: 5, fill: '#ef4444' }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: '150ms' }}>
          <h3 className="font-bold text-base mb-1" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Spending Breakdown</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>By category this year</p>
          {loading ? <div className="skeleton h-52 w-full" /> : categories.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={145}>
                <PieChart>
                  <Pie data={categories} dataKey="total" nameKey="category" cx="50%" cy="50%"
                    innerRadius={38} outerRadius={62} paddingAngle={2} strokeWidth={0}>
                    {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v, name) => [fmt(v), name]}
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, fontSize: 12 }}
                    itemStyle={{ color: '#f1f5f9' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-2 max-h-32 overflow-y-auto pr-1">
                {categories.slice(0, 6).map((c, i) => (
                  <div key={c.category} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>{c.category}</span>
                    <span className="text-xs font-mono font-medium" style={{ color: 'var(--text-primary)' }}>{fmt(c.total)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48 text-sm" style={{ color: 'var(--text-muted)' }}>No expense data yet</div>
          )}
        </div>
      </div>

      {/* Bar chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <h3 className="font-bold text-base mb-1" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Monthly Overview</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>Income vs Expense per month</p>
          {loading ? <div className="skeleton h-44 w-full" /> : (
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={trends} barGap={4} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} {...gridStyle} />
                <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="income" name="income" fill="#22c55e" radius={[4,4,0,0]} maxBarSize={22} />
                <Bar dataKey="expense" name="expense" fill="#ef4444" radius={[4,4,0,0]} maxBarSize={22} opacity={0.75} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card p-5 animate-slide-up" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>Recent Transactions</h3>
            <a href="/transactions" className="text-xs text-green-500 hover:text-green-400 transition-colors font-medium">View all →</a>
          </div>
          {loading ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="skeleton h-11 w-full" />)}</div>
          ) : recentTxns.length > 0 ? (
            <div className="space-y-1">
              {recentTxns.map((txn, i) => (
                <div key={txn._id}
                  className="flex items-center gap-3 p-2.5 rounded-xl transition-colors duration-150"
                  style={{ animationDelay: `${i * 50}ms` }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--nav-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${txn.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                    {txn.type === 'income'
                      ? <TrendingUp size={14} className="text-green-500" />
                      : <TrendingDown size={14} className="text-red-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{txn.title}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{txn.category} · {format(new Date(txn.date), 'MMM d')}</p>
                  </div>
                  <span className={`text-sm font-mono font-semibold ${txn.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                    {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'var(--text-muted)' }}>No transactions yet</div>
          )}
        </div>
      </div>
    </div>
  )
}
