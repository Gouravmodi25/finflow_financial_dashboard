import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount — verify stored token
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      authAPI.me()
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    toast.success(`Welcome back, ${res.data.user.name}!`)
    return res.data
  }

  const register = async (name, email, password, role = 'viewer') => {
    const res = await authAPI.register({ name, email, password, role })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    toast.success(`Account created! Welcome, ${res.data.user.name}!`)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    toast.success('Logged out successfully')
  }

  const switchRole = async (role) => {
    try {
      await authAPI.switchRole(role)
      setUser(prev => ({ ...prev, role }))
      toast.success(`Switched to ${role} mode`)
    } catch {
      toast.error('Failed to switch role')
    }
  }

  const updateProfile = async (data) => {
    const res = await authAPI.updateProfile(data)
    setUser(res.data.user)
    toast.success('Profile updated!')
    return res.data
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, switchRole, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be within AuthProvider')
  return ctx
}
