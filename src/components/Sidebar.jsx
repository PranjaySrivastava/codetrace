// src/components/Sidebar.jsx
// Persistent sidebar for desktop; slide-in drawer on mobile.

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard',  icon: '▦',  label: 'Dashboard'       },
  { to: '/log',        icon: '＋',  label: 'Log Problem'     },
  { to: '/problems',   icon: '≡',  label: 'Problem Journal' },
  { to: '/analytics',  icon: '◈',  label: 'Analytics'       },
  { to: '/revision',   icon: '↻',  label: 'Revision Queue'  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [open, setOpen]  = useState(false);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 pt-6 pb-8">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">⬡</span>
          <span className="font-display font-bold text-xl text-white tracking-tight">
            Code<span className="text-brand-400">Trace</span>
          </span>
        </div>
        <p className="text-xs text-gray-500 font-mono mt-1 ml-9">v1.0 · Problem Journal</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="text-base w-5 text-center">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 pb-6 space-y-2">
        <div className="glass-card px-3 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400 font-display font-bold text-sm flex-shrink-0">
            {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-display font-semibold text-white truncate">
              {user?.displayName || 'Coder'}
            </p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-ghost w-full text-left text-xs text-gray-500">
          Sign out →
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed top-4 left-4 z-50 md:hidden glass-card p-2 rounded-xl"
        aria-label="Toggle menu"
      >
        <span className="block w-5 h-0.5 bg-gray-300 mb-1" />
        <span className="block w-5 h-0.5 bg-gray-300 mb-1" />
        <span className="block w-4 h-0.5 bg-gray-300" />
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-surface-800 border-r border-surface-700/50
        transform transition-transform duration-300 md:hidden
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-surface-800/80 border-r border-surface-700/50 min-h-screen sticky top-0 flex-shrink-0">
        <SidebarContent />
      </aside>
    </>
  );
}
