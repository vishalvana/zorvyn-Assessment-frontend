import { useEffect, useState, useCallback } from 'react'
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Plus, Search, Pencil, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'

const CATEGORIES = ['SALARY','FOOD','RENT','UTILITIES','FREELANCE','TRANSPORT','HEALTHCARE','ENTERTAINMENT','OTHER']
const TYPES = ['INCOME','EXPENSE']

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function TxForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { amount: '', type: 'INCOME', category: 'SALARY', date: '', notes: '' })
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErr('')
    try {
      await onSave({ ...form, amount: parseFloat(form.amount) })
      onClose()
    } catch (e) {
      setErr(e.response?.data?.message || 'Something went wrong')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Amount (₹)</label>
          <input className="input" type="number" min="0.01" step="0.01" required
            value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Date</label>
          <input className="input" type="date" required value={form.date} onChange={e => set('date', e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Type</label>
          <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
            {TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Category</label>
          <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-600 block mb-1">Notes</label>
        <input className="input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional description" />
      </div>
      {err && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-xl">{err}</p>}
      <div className="flex gap-2 mt-1">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  )
}

export default function TransactionsPage() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole('ADMIN')

  const [data, setData]         = useState({ content: [], totalPages: 0, totalElements: 0 })
  const [page, setPage]         = useState(0)
  const [filters, setFilters]   = useState({ type: '', category: '' })
  const [loading, setLoading]   = useState(false)
  const [modal, setModal]       = useState(null) // null | 'create' | tx object

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 10, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) }
      const res = await getTransactions(params)
      setData(res.data.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { load() }, [load])

  const handleSave = async (form) => {
    if (modal === 'create') await createTransaction(form)
    else await updateTransaction(modal.id, form)
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return
    await deleteTransaction(id)
    load()
  }

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(0) }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Transactions</h1>
          <p className="text-sm text-slate-400 mt-0.5">{data.totalElements} records</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Add transaction
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select className="input w-auto text-sm" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
          <option value="">All types</option>
          {TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <select className="input w-auto text-sm" value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        {(filters.type || filters.category) && (
          <button onClick={() => { setFilters({ type: '', category: '' }); setPage(0) }}
            className="btn-secondary text-sm flex items-center gap-1">
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Notes</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Type</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-500">Amount</th>
                {isAdmin && <th className="px-4 py-3 text-xs font-medium text-slate-500" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">Loading...</td></tr>
              ) : data.content.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">No transactions found</td></tr>
              ) : data.content.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{tx.date}</td>
                  <td className="px-4 py-3 text-slate-700">{tx.notes || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg font-medium">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}>
                      {tx.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold
                    ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.type === 'INCOME' ? '+' : '−'}{fmt(tx.amount)}
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setModal(tx)}
                          className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-brand-600 transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDelete(tx.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Page {page + 1} of {data.totalPages}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 0}
                className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors">
                <ChevronLeft size={15} />
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <Modal
          title={modal === 'create' ? 'New transaction' : 'Edit transaction'}
          onClose={() => setModal(null)}
        >
          <TxForm
            initial={modal !== 'create' ? { ...modal, amount: modal.amount } : null}
            onSave={handleSave}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  )
}
