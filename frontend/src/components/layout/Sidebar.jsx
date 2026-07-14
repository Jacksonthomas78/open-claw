import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Bot,
  KeyRound,
  BrainCog,
  BookOpen,
  Server,
  Workflow,
  Wrench,
  MessageSquare,
  Settings,
  ScrollText,
  User,
  Sparkles,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/agents', label: 'Agents', icon: Bot },
  { to: '/api-keys', label: 'API Keys', icon: KeyRound },
  { to: '/memory', label: 'Memory', icon: BrainCog },
  { to: '/knowledge-base', label: 'Knowledge Base', icon: BookOpen },
  { to: '/mcp-servers', label: 'MCP Servers', icon: Server },
  { to: '/workflows', label: 'Workflows', icon: Workflow },
  { to: '/tools', label: 'Tools', icon: Wrench },
  { to: '/chat', label: 'Chat', icon: MessageSquare },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/logs', label: 'Logs', icon: ScrollText },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface/95 backdrop-blur-sm transition-transform lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-semibold text-white">
              Open<span className="gradient-text">Claw</span>
            </span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-white/5 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-gradient-to-r from-accent/20 to-accent-2/10 text-white ring-1 ring-accent/30'
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-4 text-xs text-gray-500">
          OpenClaw v0.1 &middot; Personal AI Assistant
        </div>
      </aside>
    </>
  );
}
