import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { TransactionProvider } from './context/TransactionContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Insights from './pages/Insights'
import Loading from './components/ui/Loading'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  return !user ? children : <Navigate to="/dashboard" replace />
}

function AppRoutes() {
  const { dark } = useTheme()
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: dark ? '#1e293b' : '#ffffff',
            color: dark ? '#f1f5f9' : '#0f172a',
            border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
            borderRadius: '12px',
            fontSize: '14px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: dark ? '#0f172a' : '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: dark ? '#0f172a' : '#fff' } },
        }}
      />
      <Routes>
        <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/"         element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index           element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"    element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="insights"     element={<Insights />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TransactionProvider>
          <AppRoutes />
        </TransactionProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
