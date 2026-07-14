import { useState } from 'react';
import { Plus, Search, Pin, Trash2, Download, MessageSquare } from 'lucide-react';
import clsx from 'clsx';

export default function ChatHistoryPanel({ chats, activeChatId, onSelect, onCreate, onPin, onDelete, onExport }) {
  const [query, setQuery] = useState('');

  const filtered = chats.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));
  const pinned = filtered.filter((c) => c.pinned);
  const rest = filtered.filter((c) => !c.pinned);

  const renderChat = (c) => (
    <div
      key={c.id}
      onClick={() => onSelect(c.id)}
      className={clsx(
        'group flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors',
        activeChatId === c.id ? 'bg-accent/10 text-white ring-1 ring-accent/30' : 'text-gray-400 hover:bg-white/5'
      )}
    >
      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{c.title}</span>
      <span className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPin(c);
          }}
          className={clsx('rounded p-1 hover:bg-white/10', c.pinned && 'text-accent')}
        >
          <Pin className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExport(c);
          }}
          className="rounded p-1 hover:bg-white/10"
        >
          <Download className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(c);
          }}
          className="rounded p-1 hover:bg-white/10 hover:text-red-400"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </span>
    </div>
  );

  return (
    <div className="flex h-full w-72 shrink-0 flex-col border-r border-border">
      <div className="space-y-3 p-3">
        <button
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-2 py-2.5 text-sm font-medium text-white shadow-lg shadow-accent/20 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Chat
        </button>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats…"
            className="w-full rounded-xl border border-border bg-surface-2 py-2 pl-8 pr-3 text-xs text-gray-100 outline-none placeholder:text-gray-500 focus:border-accent"
          />
        </div>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {pinned.length > 0 && (
          <>
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-600">Pinned</p>
            {pinned.map(renderChat)}
          </>
        )}
        {rest.length > 0 && (
          <>
            <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-gray-600">Recent</p>
            {rest.map(renderChat)}
          </>
        )}
        {filtered.length === 0 && <p className="px-2 py-4 text-center text-xs text-gray-600">No chats found</p>}
      </div>
    </div>
  );
}
