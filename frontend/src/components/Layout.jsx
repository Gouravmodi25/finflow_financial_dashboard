import React, { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, Lightbulb, LogOut,
  Menu, X, ChevronDown, Shield, Eye, Sun, Moon
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/insights', icon: Lightbulb, label: 'Insights' },
]

export default function Layout() {
  const { user, logout, switchRole } = useAuth()
  const { dark, toggleTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [roleMenuOpen, setRoleMenuOpen] = useState(false)

  const handleSwitchRole = async (role) => {
    await switchRole(role)
    setRoleMenuOpen(false)
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative z-30 lg:z-auto w-64 h-full flex flex-col
        border-r transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `} style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>

        {/* Logo + theme toggle */}
        <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/20">
              <span className="text-white font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif' }}>₹</span>
            </div>
            <div>
              <h1 className="font-bold text-base leading-none" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>FinFlow</h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Finance Dashboard</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl transition-all duration-200 theme-icon"
            style={{ background: 'var(--input-bg)', color: 'var(--text-secondary)' }}
            title={dark ? 'Switch to Light mode' : 'Switch to Dark mode'}
          >
            {dark ? <Sun size={15} className="text-yellow-400" /> : <Moon size={15} className="text-slate-500" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}
            >
              {({ isActive }) => (
                <>
                  <Icon size={17} />
                  <span>{label}</span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 space-y-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
          {/* Role switcher */}
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}
            >
              {user?.role === 'admin'
                ? <Shield size={15} className="text-green-500" />
                : <Eye size={15} style={{ color: 'var(--text-muted)' }} />}
              <div className="flex-1 text-left">
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Current Role</p>
                <p className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>{user?.role}</p>
              </div>
              <ChevronDown size={13} className={`transition-transform duration-200 ${roleMenuOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--text-muted)' }} />
            </button>

            {roleMenuOpen && (
              <div className="absolute bottom-full mb-2 left-0 right-0 rounded-xl overflow-hidden shadow-xl z-10 animate-slide-up"
                style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
                {['admin', 'viewer'].map(role => (
                  <button key={role} onClick={() => handleSwitchRole(role)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm capitalize transition-colors"
                    style={{ color: user?.role === role ? '#22c55e' : 'var(--text-secondary)', background: user?.role === role ? 'rgba(34,197,94,0.08)' : 'transparent' }}
                    onMouseEnter={e => { if (user?.role !== role) e.currentTarget.style.background = 'var(--nav-hover)' }}
                    onMouseLeave={e => { if (user?.role !== role) e.currentTarget.style.background = 'transparent' }}
                  >
                    {role === 'admin' ? <Shield size={13} /> : <Eye size={13} />}
                    {role}
                    {user?.role === role && <span className="ml-auto text-xs text-green-500">Active</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User info */}
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-green-500/20">
              <span className="text-white text-sm font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            </div>
            <button onClick={logout} className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10 hover:text-red-500"
              style={{ color: 'var(--text-muted)' }} title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b"
          style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-green-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">₹</span>
            </div>
            <span className="font-bold text-base" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>FinFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-xl theme-icon" style={{ background: 'var(--input-bg)', color: 'var(--text-secondary)' }}>
              {dark ? <Sun size={15} className="text-yellow-400" /> : <Moon size={15} />}
            </button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-xl" style={{ background: 'var(--input-bg)' }}>
              {sidebarOpen ? <X size={19} style={{ color: 'var(--text-primary)' }} /> : <Menu size={19} style={{ color: 'var(--text-primary)' }} />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
