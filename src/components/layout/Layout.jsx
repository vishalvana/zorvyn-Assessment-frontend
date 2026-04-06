import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, ArrowLeftRight, Users, LogOut, TrendingUp
} from 'lucide-react'

function NavItem({ to, icon: Icon, label, allowed }) {
  if (!allowed) return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 cursor-not-allowed text-sm select-none">
      <Icon size={16} />
      <span>{label}</span>
      <span className="ml-auto text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded-md">locked</span>
    </div>
  )
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
         ${isActive
           ? 'bg-brand-600 text-white shadow-sm'
           : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`
      }
    >
      <Icon size={16} />
      <span>{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout, hasRole } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const roleColor = {
    ADMIN:   'bg-violet-100 text-violet-700',
    ANALYST: 'bg-blue-100 text-blue-700',
    VIEWER:  'bg-slate-100 text-slate-600',
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-white border-r border-slate-100 flex flex-col py-5 px-3">
        {/* Logo */}
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center">
            <TrendingUp size={16} className="text-white" />
          </div>
          <span className="font-semibold text-slate-800 text-sm">FinanceOS</span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 flex-1">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-3 mb-1">Menu</p>
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" allowed={true} />
          <NavItem to="/transactions" icon={ArrowLeftRight} label="Transactions" allowed={hasRole('ANALYST', 'ADMIN')} />
          <NavItem to="/users" icon={Users} label="Users" allowed={hasRole('ADMIN')} />
        </nav>

        {/* User card */}
        <div className="border-t border-slate-100 pt-4 mt-4">
          <div className="flex items-center gap-2.5 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-semibold flex-shrink-0">
              {initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-800 truncate">{user?.name}</p>
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${roleColor[user?.role]}`}>
                {user?.role}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
