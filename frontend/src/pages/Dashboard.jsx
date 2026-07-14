import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { KeyRound, MessageSquare, Wrench, BrainCog, ArrowUpRight } from 'lucide-react';
import Card from '../components/common/Card';
import { keysApi, chatsApi, agentApi, memoryApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

function StatCard({ icon: Icon, label, value, to, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay }}>
      <Link to={to}>
        <Card className="group p-5 transition-transform hover:-translate-y-0.5 hover:border-accent/40">
          <div className="flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-accent-2/10 ring-1 ring-accent/20">
              <Icon className="h-5 w-5 text-accent" />
            </div>
            <ArrowUpRight className="h-4 w-4 text-gray-600 transition-colors group-hover:text-accent" />
          </div>
          <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
          <p className="text-sm text-gray-400">{label}</p>
        </Card>
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ keys: 0, chats: 0, tools: 0, memories: 0 });
  const [config, setConfig] = useState(null);

  useEffect(() => {
    Promise.all([keysApi.list(), chatsApi.list(), agentApi.getConfig(), memoryApi.list()])
      .then(([keys, chats, cfg, memories]) => {
        setStats({
          keys: keys.data.keys.length,
          chats: chats.data.chats.length,
          tools: cfg.data.config.enabledTools?.length || 0,
          memories: memories.data.memories.length,
        });
        setConfig(cfg.data.config);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h2 className="text-2xl font-semibold text-white">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h2>
        <p className="mt-1 text-sm text-gray-400">Here's what's happening with your personal AI assistant.</p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={KeyRound} label="Connected API Keys" value={stats.keys} to="/api-keys" delay={0} />
        <StatCard icon={MessageSquare} label="Chat Sessions" value={stats.chats} to="/chat" delay={0.05} />
        <StatCard icon={Wrench} label="Tools Enabled" value={stats.tools} to="/tools" delay={0.1} />
        <StatCard icon={BrainCog} label="Saved Memories" value={stats.memories} to="/memory" delay={0.15} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-base font-semibold text-white">Active agent configuration</h3>
          <p className="mt-1 text-sm text-gray-400">Your OpenClaw agent's current model and behavior.</p>
          {config && (
            <div className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-gray-500">Provider</p>
                <p className="font-medium text-white capitalize">{config.provider}</p>
              </div>
              <div>
                <p className="text-gray-500">Model</p>
                <p className="font-medium text-white">{config.model}</p>
              </div>
              <div>
                <p className="text-gray-500">Temperature</p>
                <p className="font-medium text-white">{config.temperature}</p>
              </div>
              <div>
                <p className="text-gray-500">Max tokens</p>
                <p className="font-medium text-white">{config.maxTokens}</p>
              </div>
              <div>
                <p className="text-gray-500">Tools enabled</p>
                <p className="font-medium text-white">{config.enabledTools?.length || 0}</p>
              </div>
            </div>
          )}
          <Link
            to="/agents"
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Adjust agent settings <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Card>

        <Card className="p-6">
          <h3 className="text-base font-semibold text-white">Quick start</h3>
          <ul className="mt-4 space-y-3 text-sm text-gray-400">
            <li>1. Connect a provider under API Keys</li>
            <li>2. Pick a model under Agents</li>
            <li>3. Start chatting in Chat</li>
          </ul>
          <Link to="/chat">
            <button className="mt-5 w-full rounded-xl bg-gradient-to-r from-accent to-accent-2 py-2.5 text-sm font-medium text-white shadow-lg shadow-accent/20 hover:brightness-110">
              Open Chat
            </button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
