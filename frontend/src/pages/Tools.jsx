import { useEffect, useState } from 'react';
import { Calculator, Search, HardDrive, Globe, Mail, Calendar, CloudSun, Code2, Database, Lock, Plus } from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { agentApi } from '../api/endpoints';

const TOOL_ICONS = {
  calculator: Calculator,
  web_search: Search,
  weather: CloudSun,
};

const UPCOMING_TOOLS = [
  { name: 'Filesystem', icon: HardDrive, description: 'Read and write local files the agent is granted access to.' },
  { name: 'Browser', icon: Globe, description: 'Navigate and extract content from live web pages.' },
  { name: 'Email', icon: Mail, description: 'Send and read email via a connected Gmail key.' },
  { name: 'Calendar', icon: Calendar, description: 'Create and query events via Google Calendar.' },
  { name: 'GitHub', icon: Code2, description: 'Open issues, read repos, and manage pull requests.' },
  { name: 'Database', icon: Database, description: 'Query a connected Postgres/MongoDB/Redis instance.' },
];

export default function Tools() {
  const [config, setConfig] = useState(null);
  const [tools, setTools] = useState([]);

  useEffect(() => {
    Promise.all([agentApi.getConfig(), agentApi.listTools()]).then(([cfg, t]) => {
      setConfig(cfg.data.config);
      setTools(t.data.tools);
    });
  }, []);

  const toggleTool = async (id) => {
    const enabled = config.enabledTools.includes(id)
      ? config.enabledTools.filter((t) => t !== id)
      : [...config.enabledTools, id];
    const { data } = await agentApi.updateConfig({ enabledTools: enabled });
    setConfig(data.config);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Tool Manager</h2>
          <p className="mt-1 text-sm text-gray-400">Enable the built-in tools your agent can call during Chat.</p>
        </div>
        <button
          disabled
          className="flex cursor-not-allowed items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm text-gray-500"
          title="Custom tool import coming in a later phase"
        >
          <Plus className="h-4 w-4" /> Import Tool
        </button>
      </div>

      <h3 className="mb-3 text-sm font-semibold text-gray-300">Built-in tools</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tools.map((t) => {
          const Icon = TOOL_ICONS[t.id] || Calculator;
          const enabled = config?.enabledTools.includes(t.id);
          return (
            <Card key={t.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-accent-2/10 ring-1 ring-accent/20">
                  <Icon className="h-4.5 w-4.5 text-accent" />
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={!!enabled}
                    onChange={() => toggleTool(t.id)}
                    className="peer sr-only"
                  />
                  <div className="h-5 w-9 rounded-full bg-white/10 transition-colors peer-checked:bg-accent" />
                  <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
                </label>
              </div>
              <p className="mt-3 text-sm font-medium text-white">{t.name}</p>
              <p className="mt-1 text-xs text-gray-500">{t.description}</p>
              <Badge tone={enabled ? 'success' : 'neutral'} className="mt-3">
                {enabled ? 'Enabled' : 'Disabled'}
              </Badge>
            </Card>
          );
        })}
      </div>

      <h3 className="mb-3 mt-8 text-sm font-semibold text-gray-300">Coming soon</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {UPCOMING_TOOLS.map((t) => (
          <Card key={t.name} className="p-4 opacity-60">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
                <t.icon className="h-4.5 w-4.5 text-gray-400" />
              </div>
              <Lock className="h-4 w-4 text-gray-600" />
            </div>
            <p className="mt-3 text-sm font-medium text-gray-300">{t.name}</p>
            <p className="mt-1 text-xs text-gray-500">{t.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
