import { useEffect, useState } from 'react';
import { Search, Plus, Trash2, Pin, BrainCog } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { memoryApi } from '../api/endpoints';

const TYPES = [
  { id: 'all', label: 'All' },
  { id: 'short_term', label: 'Short Term' },
  { id: 'long_term', label: 'Long Term' },
  { id: 'conversation', label: 'Conversation' },
  { id: 'custom', label: 'Custom' },
];

export default function Memory() {
  const [memories, setMemories] = useState([]);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [newContent, setNewContent] = useState('');
  const [adding, setAdding] = useState(false);

  const load = async () => {
    const { data } = await memoryApi.list({
      q: query || undefined,
      type: type === 'all' ? undefined : type,
    });
    setMemories(data.memories);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, type]);

  const addMemory = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    setAdding(true);
    try {
      await memoryApi.create({ content: newContent, type: 'custom' });
      setNewContent('');
      await load();
    } finally {
      setAdding(false);
    }
  };

  const togglePin = async (m) => {
    await memoryApi.update(m.id, { pinned: !m.pinned });
    await load();
  };

  const remove = async (id) => {
    await memoryApi.remove(id);
    await load();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white">Memory</h2>
        <p className="mt-1 text-sm text-gray-400">
          What your agent remembers across conversations — short-term, long-term, and pinned facts.
        </p>
      </div>

      <Card className="mb-6 p-4">
        <form onSubmit={addMemory} className="flex gap-2">
          <input
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Add a custom memory, e.g. 'Prefers concise answers'"
            className="flex-1 rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <Button type="submit" loading={adding}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </form>
      </Card>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search memory…"
            className="w-full rounded-xl border border-border bg-surface-2 py-2.5 pl-9 pr-3 text-sm text-gray-100 outline-none placeholder:text-gray-500 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                type === t.id ? 'border-accent/40 bg-accent/10 text-violet-300' : 'border-border text-gray-400 hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {memories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BrainCog className="mb-3 h-10 w-10 text-gray-600" />
          <p className="text-sm text-gray-500">No memories yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {memories.map((m) => (
            <Card key={m.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone="neutral">{m.type.replace('_', ' ')}</Badge>
                  {m.pinned && <Badge tone="accent"><Pin className="h-3 w-3" /> Pinned</Badge>}
                </div>
                <p className="truncate text-sm text-gray-200">{m.content}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  onClick={() => togglePin(m)}
                  className={`rounded-lg p-2 hover:bg-white/5 ${m.pinned ? 'text-accent' : 'text-gray-500'}`}
                >
                  <Pin className="h-4 w-4" />
                </button>
                <button onClick={() => remove(m.id)} className="rounded-lg p-2 text-gray-500 hover:bg-white/5 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
