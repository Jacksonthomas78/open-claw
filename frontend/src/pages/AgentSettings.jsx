import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Save, Sparkles } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { agentApi } from '../api/endpoints';

function Slider({ label, value, onChange, min, max, step, hint }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-300">{label}</span>
        <span className="text-xs font-mono text-accent">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#7c5cff]"
      />
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

const PROVIDER_LABELS = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  gemini: 'Google Gemini',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
};

export default function AgentSettings() {
  const [config, setConfig] = useState(null);
  const [catalog, setCatalog] = useState({});
  const [tools, setTools] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([agentApi.getConfig(), agentApi.listModels(), agentApi.listTools()]).then(
      ([cfg, models, t]) => {
        setConfig(cfg.data.config);
        setCatalog(models.data.catalog);
        setTools(t.data.tools);
      }
    );
  }, []);

  const set = (patch) => setConfig((c) => ({ ...c, ...patch }));

  const toggleTool = (id) => {
    setConfig((c) => {
      const enabled = c.enabledTools.includes(id)
        ? c.enabledTools.filter((t) => t !== id)
        : [...c.enabledTools, id];
      return { ...c, enabledTools: enabled };
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await agentApi.updateConfig(config);
      setConfig(data.config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  if (!config) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  const models = catalog[config.provider] || [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-2">
          <Bot className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Your OpenClaw Agent</h2>
          <p className="text-sm text-gray-400">Reasoning, planning, tool calling, and memory — one personal agent.</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {['Reasoning', 'Planning', 'Tool Calling', 'RAG Ready', 'Streaming', 'Function Calling', 'Conversation Memory'].map(
          (cap) => (
            <Badge key={cap} tone="accent">
              <Sparkles className="h-3 w-3" /> {cap}
            </Badge>
          )
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Model</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-300">Provider</span>
              <select
                value={config.provider}
                onChange={(e) => {
                  const provider = e.target.value;
                  set({ provider, model: (catalog[provider] || [])[0] || '' });
                }}
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                {Object.keys(catalog).map((p) => (
                  <option key={p} value={p}>
                    {PROVIDER_LABELS[p] || p}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-300">Model</span>
              <select
                value={config.model}
                onChange={(e) => set({ model: e.target.value })}
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs text-gray-500">
              Need Llama, Qwen, Mixtral, or Phi? Pick Groq or OpenRouter above — they route to those open-weight
              models under the hood.
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Generation parameters</h3>
          <div className="space-y-4">
            <Slider label="Temperature" value={config.temperature} onChange={(v) => set({ temperature: v })} min={0} max={2} step={0.05} />
            <Slider label="Top P" value={config.topP} onChange={(v) => set({ topP: v })} min={0} max={1} step={0.05} />
            <Slider label="Top K" value={config.topK} onChange={(v) => set({ topK: v })} min={0} max={100} step={1} />
            <Slider label="Max Tokens" value={config.maxTokens} onChange={(v) => set({ maxTokens: v })} min={64} max={8192} step={64} />
            <Slider
              label="Frequency Penalty"
              value={config.frequencyPenalty}
              onChange={(v) => set({ frequencyPenalty: v })}
              min={-2}
              max={2}
              step={0.1}
            />
            <Slider
              label="Presence Penalty"
              value={config.presencePenalty}
              onChange={(v) => set({ presencePenalty: v })}
              min={-2}
              max={2}
              step={0.1}
            />
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-gray-300">System prompt</h3>
          <textarea
            value={config.systemPrompt}
            onChange={(e) => set({ systemPrompt: e.target.value })}
            rows={5}
            className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-3 text-sm text-gray-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-gray-300">Enabled tools</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {tools.map((t) => (
              <label
                key={t.id}
                className="flex cursor-pointer items-start gap-2 rounded-xl border border-border bg-surface-2 p-3"
              >
                <input
                  type="checkbox"
                  checked={config.enabledTools.includes(t.id)}
                  onChange={() => toggleTool(t.id)}
                  className="mt-0.5 accent-[#7c5cff]"
                />
                <span>
                  <span className="block text-sm font-medium text-white">{t.name}</span>
                  <span className="block text-xs text-gray-500">{t.description}</span>
                </span>
              </label>
            ))}
          </div>
          {config.provider === 'gemini' && (
            <p className="mt-3 text-xs text-amber-400">
              Note: tool calling isn't wired up for Gemini yet — the model will chat normally but won't invoke tools.
            </p>
          )}
        </Card>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sticky bottom-6 mt-6 flex justify-end">
        <Button onClick={save} loading={saving} className="shadow-2xl">
          <Save className="h-4 w-4" /> {saved ? 'Saved!' : 'Save changes'}
        </Button>
      </motion.div>
    </div>
  );
}
