import { useEffect, useState } from 'react'
import { getSummary, getCategoryBreakdown, getTrends, getRecent } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, Activity } from 'lucide-react'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#ec4899','#14b8a6']

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={15} />
        </div>
      </div>
      <p className="text-2xl font-semibold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const { hasRole } = useAuth()
  const [summary, setSummary]     = useState(null)
  const [categories, setCategories] = useState([])
  const [trends, setTrends]       = useState([])
  const [recent, setRecent]       = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, c, t] = await Promise.all([getSummary(), getCategoryBreakdown(), getTrends()])
        setSummary(s.data.data)
        setCategories(c.data.data)
        setTrends(t.data.data)
        if (hasRole('ANALYST', 'ADMIN')) {
          const r = await getRecent()
          setRecent(r.data.data)
        }
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [hasRole])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-0.5">Financial overview</p>
      </div>

      {/* Stat cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total income" value={fmt(summary.totalIncome)}
            icon={TrendingUp} color="bg-emerald-50 text-emerald-600"
            sub={`${summary.totalTransactions} transactions`} />
          <StatCard label="Total expenses" value={fmt(summary.totalExpenses)}
            icon={TrendingDown} color="bg-red-50 text-red-500" />
          <StatCard label="Net balance" value={fmt(summary.netBalance)}
            icon={Wallet} color="bg-brand-50 text-brand-600" />
          <StatCard label="Transactions" value={summary.totalTransactions}
            icon={Activity} color="bg-amber-50 text-amber-600" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Trend chart */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-sm font-medium text-slate-700 mb-4">Monthly trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trends} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: 12 }}
                formatter={(v, n) => [fmt(v), n === 'income' ? 'Income' : 'Expense']}
              />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#ig)" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#eg)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category pie */}
        <div className="card p-5">
          <h2 className="text-sm font-medium text-slate-700 mb-4">By category</h2>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={categories} dataKey="total" nameKey="category"
                cx="50%" cy="50%" outerRadius={60} innerRadius={35} paddingAngle={2}>
                {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: 12 }}
                formatter={(v, n) => [fmt(v), n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-3 flex flex-col gap-1.5">
            {categories.slice(0, 5).map((c, i) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-slate-500">{c.category}</span>
                </div>
                <span className="font-medium text-slate-700">{c.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      {hasRole('ANALYST', 'ADMIN') && recent.length > 0 && (
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-medium text-slate-700">Recent activity</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recent.map(tx => (
              <div key={tx.id} className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-medium
                    ${tx.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                    {tx.category[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">{tx.notes || tx.category}</p>
                    <p className="text-xs text-slate-400">{tx.date} · {tx.category}</p>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {tx.type === 'INCOME' ? '+' : '−'}{fmt(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
