import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Pencil, Trash2, RotateCcw, Wrench, Bot, User as UserIcon } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

export default function ChatMessage({ message, isLast, onEdit, onDelete, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const isUser = message.role === 'user';

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const saveEdit = () => {
    onEdit(message.id, draft);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isUser ? 'bg-surface-2 ring-1 ring-border' : 'bg-gradient-to-br from-accent to-accent-2'
        }`}
      >
        {isUser ? <UserIcon className="h-4 w-4 text-gray-300" /> : <Bot className="h-4 w-4 text-white" />}
      </div>

      <div className={`group max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {message.toolTrace?.length > 0 && (
          <div className="mb-2 space-y-1">
            {message.toolTrace.map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1 text-xs text-gray-400">
                <Wrench className="h-3 w-3 text-accent" /> Called <span className="font-mono text-gray-300">{t.name}</span>
              </div>
            ))}
          </div>
        )}

        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser ? 'bg-gradient-to-br from-accent to-accent-2 text-white' : 'border border-border bg-surface text-gray-100'
          }`}
        >
          {editing ? (
            <div className="space-y-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-black/20 p-2 text-sm text-white outline-none"
              />
              <div className="flex gap-2">
                <button onClick={saveEdit} className="rounded-lg bg-white/20 px-3 py-1 text-xs">
                  Save
                </button>
                <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1 text-xs text-white/70">
                  Cancel
                </button>
              </div>
            </div>
          ) : isUser ? (
            <p className="whitespace-pre-wrap text-sm">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content || '…'} />
          )}
        </div>

        {!editing && (
          <div className="mt-1 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button onClick={copy} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-gray-300">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            {isUser && (
              <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-gray-300">
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {!isUser && isLast && (
              <button onClick={() => onRegenerate(message.id)} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-gray-300">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            <button onClick={() => onDelete(message.id)} className="rounded-lg p-1.5 text-gray-500 hover:bg-white/5 hover:text-red-400">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
