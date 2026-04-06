import { useEffect, useState, useCallback } from 'react'
import { getUsers, createUser, updateUser, changeRole, changeStatus } from '../services/api'
import { Plus, X, ChevronLeft, ChevronRight, UserCheck, UserX } from 'lucide-react'

const ROLES = ['VIEWER', 'ANALYST', 'ADMIN']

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

function UserForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { name: '', email: '', password: '', role: 'VIEWER' })
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const isEdit = !!initial

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErr('')
    try {
      await onSave(form)
      onClose()
    } catch (e) {
      setErr(e.response?.data?.message || 'Something went wrong')
    } finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <label className="text-xs font-medium text-slate-600 block mb-1">Full name</label>
        <input className="input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Rahul Kumar" />
      </div>
      <div>
        <label className="text-xs font-medium text-slate-600 block mb-1">Email</label>
        <input className="input" type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="user@finance.com" />
      </div>
      {!isEdit && (
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Password</label>
          <input className="input" type="password" required minLength={6} value={form.password}
            onChange={e => set('password', e.target.value)} placeholder="Min 6 characters" />
        </div>
      )}
      {!isEdit && (
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Role</label>
          <select className="input" value={form.role} onChange={e => set('role', e.target.value)}>
            {ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
      )}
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

const roleClass = {
  ADMIN:   'badge-admin',
  ANALYST: 'badge-analyst',
  VIEWER:  'badge-viewer',
}

export default function UsersPage() {
  const [data, setData]       = useState({ content: [], totalPages: 0, totalElements: 0 })
  const [page, setPage]       = useState(0)
  const [loading, setLoading] = useState(false)
  const [modal, setModal]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getUsers({ page, size: 10 })
      setData(res.data.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => { load() }, [load])

  const handleSave = async (form) => {
    if (modal === 'create') await createUser(form)
    else await updateUser(modal.id, { name: form.name, email: form.email })
    load()
  }

  const handleRoleChange = async (id, role) => {
    await changeRole(id, role)
    load()
  }

  const handleStatusToggle = async (user) => {
    const next = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    await changeStatus(user.id, next)
    load()
  }

  const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Users</h1>
          <p className="text-sm text-slate-400 mt-0.5">{data.totalElements} members</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={15} /> Add user
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">User</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Role</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500">Joined</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">Loading...</td></tr>
              ) : data.content.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                        {initials(u.name)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                      className={`text-xs font-medium border-0 bg-transparent cursor-pointer rounded-lg px-1 py-0.5
                        focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${roleClass[u.role]}`}
                    >
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full
                      ${u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 font-mono">
                    {u.createdAt?.slice(0, 10)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setModal(u)}
                        className="text-xs text-slate-400 hover:text-brand-600 px-2 py-1 rounded-lg hover:bg-brand-50 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleStatusToggle(u)}
                        className={`p-1.5 rounded-lg transition-colors
                          ${u.status === 'ACTIVE'
                            ? 'hover:bg-red-50 text-slate-400 hover:text-red-500'
                            : 'hover:bg-emerald-50 text-slate-400 hover:text-emerald-600'}`}
                        title={u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      >
                        {u.status === 'ACTIVE' ? <UserX size={13} /> : <UserCheck size={13} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-400">Page {page + 1} of {data.totalPages}</p>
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

      {modal && (
        <Modal
          title={modal === 'create' ? 'Add user' : 'Edit user'}
          onClose={() => setModal(null)}
        >
          <UserForm
            initial={modal !== 'create' ? modal : null}
            onSave={handleSave}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  )
}
