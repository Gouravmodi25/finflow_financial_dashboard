import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, TrendingUp, Shield, Zap, Sun, Moon, User, Mail, Lock, ChevronRight } from 'lucide-react'

export default function Login() {
  const { login, register } = useAuth()
  const { dark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'viewer',
  })

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.email || !form.password) return toast.error('Please fill in all fields')

    if (mode === 'register') {
      if (!form.name.trim()) return toast.error('Name is required')
      if (form.name.trim().length < 2) return toast.error('Name must be at least 2 characters')
      if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
      if (form.password !== form.confirmPassword) return toast.error('Passwords do not match')
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await register(form.name.trim(), form.email, form.password, form.role)
      }
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || (mode === 'login' ? 'Login failed' : 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'viewer' })
    setShowPass(false)
    setShowConfirmPass(false)
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>

      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, transparent 60%)' }} />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full blur-3xl" style={{ background: 'rgba(34,197,94,0.07)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30">
              <span className="text-white font-bold text-xl" style={{ fontFamily: 'Syne, sans-serif' }}>₹</span>
            </div>
            <span className="font-bold text-xl" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>FinFlow</span>
          </div>
          <h2 className="font-bold leading-tight mb-5" style={{ fontFamily: 'Syne, sans-serif', fontSize: 44, color: 'var(--text-primary)' }}>
            Track every<br />
            <span className="text-gradient">rupee.</span><br />
            Master your<br />finances.
          </h2>
          <p className="text-lg leading-relaxed max-w-sm" style={{ color: 'var(--text-secondary)' }}>
            A powerful dashboard to visualize, analyze and understand your financial activity at a glance.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-3">
          {[
            { icon: TrendingUp, label: 'Live Insights', desc: 'Real-time analytics' },
            { icon: Shield, label: 'Role-Based', desc: 'Admin & Viewer modes' },
            { icon: Zap, label: 'Fast & Clean', desc: 'Smooth experience' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="card p-4">
              <Icon size={16} className="text-green-500 mb-2" />
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in">

          {/* Top bar */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                <span className="text-white font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>₹</span>
              </div>
              <span className="font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>FinFlow</span>
            </div>
            <div className="hidden lg:block" />
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl transition-all duration-200"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}
            >
              {dark ? <Sun size={16} className="text-yellow-400" /> : <Moon size={16} />}
            </button>
          </div>

          {/* Mode tabs */}
          <div className="flex rounded-xl overflow-hidden p-1 mb-7" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}>
            {[
              { key: 'login', label: 'Sign In' },
              { key: 'register', label: 'Create Account' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => switchMode(tab.key)}
                className="flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200"
                style={{
                  background: mode === tab.key ? 'var(--card-bg)' : 'transparent',
                  color: mode === tab.key ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: mode === tab.key ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Heading */}
          <h1 className="font-bold text-2xl mb-1" style={{ fontFamily: 'Syne, sans-serif', color: 'var(--text-primary)' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login'
              ? 'Sign in to access your finance dashboard'
              : 'Start tracking your finances today'}
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name — register only */}
            {mode === 'register' && (
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="input pl-10"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input pl-10 pr-11"
                  placeholder={mode === 'register' ? 'Min 6 characters' : '••••••••'}
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Confirm password — register only */}
            {mode === 'register' && (
              <div>
                <label className="label">Confirm Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    className="input pl-10 pr-11"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={e => set('confirmPassword', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {showConfirmPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {/* Password match indicator */}
                {form.confirmPassword && (
                  <p className={`text-xs mt-1.5 ${form.password === form.confirmPassword ? 'text-green-500' : 'text-red-500'}`}>
                    {form.password === form.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                  </p>
                )}
              </div>
            )}

            {/* Role picker — register only */}
            {mode === 'register' && (
              <div>
                <label className="label">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'admin', label: 'Admin', desc: 'Can add, edit & delete transactions', icon: Shield },
                    { value: 'viewer', label: 'Viewer', desc: 'Read-only access to data', icon: Eye },
                  ].map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => set('role', r.value)}
                      className="p-3 rounded-xl text-left transition-all duration-200"
                      style={{
                        background: form.role === r.value ? 'rgba(34,197,94,0.08)' : 'var(--input-bg)',
                        border: form.role === r.value ? '1px solid rgba(34,197,94,0.4)' : '1px solid var(--border-color)',
                      }}
                    >
                      <r.icon size={15} className={form.role === r.value ? 'text-green-500' : ''} style={form.role !== r.value ? { color: 'var(--text-muted)' } : {}} />
                      <p className="text-sm font-medium mt-1.5" style={{ color: form.role === r.value ? '#22c55e' : 'var(--text-primary)' }}>
                        {r.label}
                      </p>
                      <p className="text-xs mt-0.5 leading-tight" style={{ color: 'var(--text-muted)' }}>{r.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-base flex items-center justify-center gap-2 mt-2 shadow-md shadow-green-500/20"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Switch mode link */}
          <p className="text-center text-sm mt-5" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="font-medium text-green-500 hover:text-green-400 transition-colors"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>

          {/* Info box */}
          <div className="mt-6 p-4 rounded-xl" style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)' }}>
            <p className="text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <Shield size={12} className="text-green-500" /> Role Permissions
            </p>
            <div className="space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              <p><span className="text-green-500 font-medium">Admin</span> — Full access: view, add, edit, delete transactions</p>
              <p><span style={{ color: 'var(--text-secondary)' }} className="font-medium">Viewer</span> — Read-only: view dashboard, charts & insights</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
