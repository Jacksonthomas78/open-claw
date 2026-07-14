import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';

import Dashboard from './pages/Dashboard';
import AgentSettings from './pages/AgentSettings';
import ApiKeys from './pages/ApiKeys';
import Memory from './pages/Memory';
import KnowledgeBase from './pages/KnowledgeBase';
import McpServers from './pages/McpServers';
import Workflows from './pages/Workflows';
import Tools from './pages/Tools';
import Chat from './pages/Chat';
import Settings from './pages/Settings';
import Logs from './pages/Logs';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/agents" element={<AgentSettings />} />
                <Route path="/api-keys" element={<ApiKeys />} />
                <Route path="/memory" element={<Memory />} />
                <Route path="/knowledge-base" element={<KnowledgeBase />} />
                <Route path="/mcp-servers" element={<McpServers />} />
                <Route path="/workflows" element={<Workflows />} />
                <Route path="/tools" element={<Tools />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/logs" element={<Logs />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
