import React from 'react'

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-green-500 flex items-center justify-center shadow-xl shadow-green-500/30 animate-bounce-in">
          <span className="text-white font-bold text-xl" style={{ fontFamily: 'Syne, sans-serif' }}>₹</span>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-2 h-2 rounded-full bg-green-500 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading FinFlow...</p>
      </div>
    </div>
  )
}
