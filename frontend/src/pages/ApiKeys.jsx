import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CircleDashed,
  KeyRound,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import { keysApi } from '../api/endpoints';
import { apiErrorMessage } from '../api/client';

const STATUS_META = {
  connected: { tone: 'success', icon: CheckCircle2, label: 'Connected' },
  failed: { tone: 'danger', icon: XCircle, label: 'Failed' },
  untested: { tone: 'neutral', icon: CircleDashed, label: 'Untested' },
};

function ConnectModal({ open, onClose, provider, existingKey, onSaved }) {
  const [values, setValues] = useState({});
  const [customName, setCustomName] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValues({});
      setCustomName(existingKey?.customName || '');
      setCustomDescription(existingKey?.customDescription || '');
      setError('');
    }
  }, [open, existingKey]);

  if (!provider) return null;
  const isCustom = provider.id === 'custom';
  const fields = isCustom ? [{ key: 'apiKey', label: 'API Key', secret: true }] : provider.fields;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (existingKey) {
        await keysApi.update(existingKey.id, { values, customName, customDescription });
      } else {
        await keysApi.create({ providerId: provider.id, customName, customDescription, values });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err, 'Unable to save API key'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={existingKey ? `Update ${provider.name}` : `Connect ${provider.name}`}>
      <form onSubmit={submit} className="space-y-4">
        {isCustom && (
          <>
            <Input
              label="Name"
              placeholder="e.g. Internal Analytics API"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <Input
              label="Description"
              placeholder="What is this key used for?"
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
            />
          </>
        )}
        {fields.map((f) => (
          <Input
            key={f.key}
            label={f.label}
            type={f.secret ? 'password' : 'text'}
            placeholder={existingKey ? 'Leave blank to keep current value' : `Enter ${f.label}`}
            value={values[f.key] || ''}
            onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            required={!existingKey}
          />
        ))}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <p className="text-xs text-gray-500">
          Secrets are encrypted at rest (AES-256-GCM) and are never returned to the browser in plain text.
        </p>
        <Button type="submit" loading={saving} className="w-full">
          {existingKey ? 'Save changes' : 'Connect'}
        </Button>
      </form>
    </Modal>
  );
}

function ProviderLogo({ name }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-accent-2/10 text-sm font-semibold text-accent ring-1 ring-accent/20">
      {initials}
    </div>
  );
}

export default function ApiKeys() {
  const [providers, setProviders] = useState([]);
  const [keys, setKeys] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState({});
  const [testingId, setTestingId] = useState(null);
  const [modal, setModal] = useState({ open: false, provider: null, existingKey: null });

  const load = async () => {
    const [{ data: p }, { data: k }] = await Promise.all([keysApi.listProviders(), keysApi.list()]);
    setProviders(p.providers);
    setKeys(k.keys);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const keysByProvider = useMemo(() => {
    const map = {};
    for (const k of keys) {
      if (k.providerId !== 'custom') map[k.providerId] = k;
    }
    return map;
  }, [keys]);

  const customKeys = keys.filter((k) => k.providerId === 'custom');

  const categories = useMemo(() => ['All', ...new Set(providers.map((p) => p.category))], [providers]);

  const filtered = providers.filter((p) => {
    const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'All' || p.category === category;
    return matchesQuery && matchesCategory;
  });

  const handleTest = async (keyId) => {
    setTestingId(keyId);
    try {
      await keysApi.test(keyId);
      await load();
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (keyId) => {
    if (!confirm('Delete this API key? This cannot be undone.')) return;
    await keysApi.remove(keyId);
    await load();
  };

  const toggleReveal = (keyId) => setRevealed((r) => ({ ...r, [keyId]: !r[keyId] }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">API Key Manager</h2>
          <p className="mt-1 text-sm text-gray-400">Connect your own provider keys — OpenClaw uses them, never ours.</p>
        </div>
        <Button
          onClick={() => setModal({ open: true, provider: { id: 'custom', name: 'Custom API Key' }, existingKey: null })}
        >
          <Plus className="h-4 w-4" /> Add Custom Key
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search providers…"
            className="w-full rounded-xl border border-border bg-surface-2 py-2.5 pl-9 pr-3 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div className="flex flex-wrap gap-2 overflow-x-auto">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                category === c
                  ? 'border-accent/40 bg-accent/10 text-violet-300'
                  : 'border-border text-gray-400 hover:bg-white/5'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {customKeys.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-3 text-sm font-semibold text-gray-300">Custom Keys</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {customKeys.map((k) => {
              const meta = STATUS_META[k.status];
              return (
                <Card key={k.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <ProviderLogo name={k.customName || 'Custom'} />
                      <div>
                        <p className="text-sm font-medium text-white">{k.customName}</p>
                        <p className="text-xs text-gray-500">{k.customDescription || 'Custom API key'}</p>
                      </div>
                    </div>
                    <Badge tone={meta.tone}>
                      <meta.icon className="h-3 w-3" /> {meta.label}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-xs">
                    <span className="font-mono text-gray-300">
                      {revealed[k.id] ? k.fields.apiKey : '••••••••••••'}
                    </span>
                    <button onClick={() => toggleReveal(k.id)} className="text-gray-500 hover:text-gray-300">
                      {revealed[k.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  {k.lastConnectedAt && (
                    <p className="mt-2 text-[11px] text-gray-500">
                      Last connected {new Date(k.lastConnectedAt).toLocaleString()}
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="secondary"
                      className="flex-1 !py-1.5 !text-xs"
                      loading={testingId === k.id}
                      onClick={() => handleTest(k.id)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Test
                    </Button>
                    <Button
                      variant="secondary"
                      className="flex-1 !py-1.5 !text-xs"
                      onClick={() =>
                        setModal({ open: true, provider: { id: 'custom', name: k.customName }, existingKey: k })
                      }
                    >
                      Edit
                    </Button>
                    <Button variant="danger" className="!py-1.5 !px-2" onClick={() => handleDelete(k.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => {
            const key = keysByProvider[p.id];
            const meta = key ? STATUS_META[key.status] : null;
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: i * 0.01 }}>
                <Card className="flex h-full flex-col p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <ProviderLogo name={p.name} />
                      <div>
                        <p className="text-sm font-medium text-white">{p.name}</p>
                        <Badge tone="neutral" className="mt-0.5">{p.category}</Badge>
                      </div>
                    </div>
                    {meta && (
                      <Badge tone={meta.tone}>
                        <meta.icon className="h-3 w-3" /> {meta.label}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-3 flex-1 text-xs text-gray-500">{p.description}</p>

                  {key ? (
                    <>
                      <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-xs">
                        <span className="font-mono text-gray-300">
                          {revealed[key.id]
                            ? Object.values(key.fields)[0]
                            : '••••••••••••'}
                        </span>
                        <button onClick={() => toggleReveal(key.id)} className="text-gray-500 hover:text-gray-300">
                          {revealed[key.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                      {key.lastConnectedAt && (
                        <p className="mt-2 text-[11px] text-gray-500">
                          Last connected {new Date(key.lastConnectedAt).toLocaleString()}
                        </p>
                      )}
                      <div className="mt-3 flex gap-2">
                        <Button
                          variant="secondary"
                          className="flex-1 !py-1.5 !text-xs"
                          loading={testingId === key.id}
                          onClick={() => handleTest(key.id)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" /> Test
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 !py-1.5 !text-xs"
                          onClick={() => setModal({ open: true, provider: p, existingKey: key })}
                        >
                          Edit
                        </Button>
                        <Button variant="danger" className="!py-1.5 !px-2" onClick={() => handleDelete(key.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      className="mt-3 w-full"
                      onClick={() => setModal({ open: true, provider: p, existingKey: null })}
                    >
                      <KeyRound className="h-4 w-4" /> Connect
                    </Button>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConnectModal
        open={modal.open}
        provider={modal.provider}
        existingKey={modal.existingKey}
        onClose={() => setModal({ open: false, provider: null, existingKey: null })}
        onSaved={load}
      />
    </div>
  );
}
