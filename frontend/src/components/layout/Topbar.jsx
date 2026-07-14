import { Menu, Bell, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ onMenuClick, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/80 px-4 py-3.5 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-base font-semibold text-white sm:text-lg">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button className="rounded-lg p-2 text-gray-400 hover:bg-white/5">
          <Bell className="h-4.5 w-4.5" />
        </button>
        <button
          onClick={() => navigate('/profile')}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-xs font-semibold text-white"
        >
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </button>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-400 hover:bg-white/5 hover:text-gray-200 sm:flex"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </header>
  );
}
