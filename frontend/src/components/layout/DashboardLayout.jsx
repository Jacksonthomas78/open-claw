import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/agents': 'Agents',
  '/api-keys': 'API Key Manager',
  '/memory': 'Memory',
  '/knowledge-base': 'Knowledge Base',
  '/mcp-servers': 'MCP Servers',
  '/workflows': 'Workflows',
  '/tools': 'Tool Manager',
  '/chat': 'Chat',
  '/settings': 'Settings',
  '/logs': 'Logs',
  '/profile': 'Profile',
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = TITLES[location.pathname] || 'OpenClaw';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
