import { useCallback, useEffect, useRef, useState } from 'react';
import { Send, Menu, Wifi, WifiOff, MessageSquarePlus } from 'lucide-react';
import ChatHistoryPanel from '../components/chat/ChatHistoryPanel';
import ChatMessage from '../components/chat/ChatMessage';
import { chatsApi } from '../api/endpoints';
import { useChatSocket } from '../hooks/useChatSocket';

function newRequestId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Chat() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(null);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const pendingRequestId = useRef(null);
  const scrollRef = useRef(null);

  const loadChats = useCallback(async () => {
    const { data } = await chatsApi.list();
    setChats(data.chats);
    return data.chats;
  }, []);

  useEffect(() => {
    loadChats().then((list) => {
      if (list.length > 0) setActiveChatId(list[0].id);
    });
  }, [loadChats]);

  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    chatsApi.messages(activeChatId).then(({ data }) => setMessages(data.messages));
  }, [activeChatId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  const handleEvent = useCallback(
    (event) => {
      if (event.requestId && event.requestId !== pendingRequestId.current) return;

      switch (event.type) {
        case 'user_message_saved':
          setMessages((m) => [...m, event.message]);
          break;
        case 'token':
          setStreaming((s) => (s ? { ...s, content: s.content + event.token } : s));
          break;
        case 'tool_call':
          setStreaming((s) =>
            s ? { ...s, toolActivity: [...s.toolActivity, { name: event.name, status: 'calling' }] } : s
          );
          break;
        case 'tool_result':
          setStreaming((s) =>
            s
              ? {
                  ...s,
                  toolActivity: s.toolActivity.map((t) =>
                    t.name === event.name && t.status === 'calling' ? { ...t, status: 'done' } : t
                  ),
                }
              : s
          );
          break;
        case 'assistant_message_saved':
          setMessages((m) => [...m, event.message]);
          setStreaming(null);
          pendingRequestId.current = null;
          loadChats();
          break;
        case 'error':
          setError(event.message);
          setStreaming(null);
          pendingRequestId.current = null;
          break;
        default:
          break;
      }
    },
    [loadChats]
  );

  const { connected, sendMessage, sendRegenerate } = useChatSocket(handleEvent);

  const ensureChat = async () => {
    if (activeChatId) return activeChatId;
    const { data } = await chatsApi.create('New Chat');
    setChats((c) => [data.chat, ...c]);
    setActiveChatId(data.chat.id);
    return data.chat.id;
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || streaming) return;
    setError('');
    const chatId = await ensureChat();
    const requestId = newRequestId();
    pendingRequestId.current = requestId;
    setStreaming({ requestId, content: '', toolActivity: [] });
    setInput('');
    sendMessage(chatId, text, requestId);
  };

  const handleRegenerate = (messageId) => {
    if (streaming) return;
    setMessages((m) => {
      const idx = m.findIndex((msg) => msg.id === messageId);
      return idx === -1 ? m : m.slice(0, idx);
    });
    const requestId = newRequestId();
    pendingRequestId.current = requestId;
    setStreaming({ requestId, content: '', toolActivity: [] });
    sendRegenerate(activeChatId, requestId);
  };

  const handleEditMessage = async (messageId, content) => {
    await chatsApi.updateMessage(activeChatId, messageId, content);
    setMessages((m) => m.map((msg) => (msg.id === messageId ? { ...msg, content } : msg)));
  };

  const handleDeleteMessage = async (messageId) => {
    await chatsApi.deleteMessage(activeChatId, messageId);
    setMessages((m) => m.filter((msg) => msg.id !== messageId));
  };

  const handlePinChat = async (chat) => {
    await chatsApi.update(chat.id, { pinned: !chat.pinned });
    loadChats();
  };

  const handleDeleteChat = async (chat) => {
    if (!confirm(`Delete "${chat.title}"? This cannot be undone.`)) return;
    await chatsApi.remove(chat.id);
    if (chat.id === activeChatId) setActiveChatId(null);
    loadChats();
  };

  const handleExportChat = async (chat) => {
    const { data } = await chatsApi.export(chat.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chat.title.replace(/[^a-z0-9]+/gi, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id;

  return (
    <div className="flex h-[calc(100vh-61px)]">
      <div className={`fixed inset-y-[61px] left-0 z-40 lg:static lg:inset-auto ${historyOpen ? 'block' : 'hidden'} lg:block`}>
        <ChatHistoryPanel
          chats={chats}
          activeChatId={activeChatId}
          onSelect={(id) => {
            setActiveChatId(id);
            setHistoryOpen(false);
          }}
          onCreate={async () => {
            const { data } = await chatsApi.create('New Chat');
            setChats((c) => [data.chat, ...c]);
            setActiveChatId(data.chat.id);
            setHistoryOpen(false);
          }}
          onPin={handlePinChat}
          onDelete={handleDeleteChat}
          onExport={handleExportChat}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-bg">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5 lg:hidden">
          <button onClick={() => setHistoryOpen((o) => !o)} className="flex items-center gap-1.5 text-sm text-gray-300">
            <Menu className="h-4 w-4" /> Chats
          </button>
          <span className={`flex items-center gap-1 text-xs ${connected ? 'text-emerald-400' : 'text-gray-500'}`}>
            {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          </span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          {messages.length === 0 && !streaming ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <MessageSquarePlus className="mb-3 h-10 w-10 text-gray-600" />
              <p className="text-sm text-gray-500">Start a conversation with your OpenClaw agent.</p>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((m) => (
                <ChatMessage
                  key={m.id}
                  message={m}
                  isLast={m.id === lastAssistantId}
                  onEdit={handleEditMessage}
                  onDelete={handleDeleteMessage}
                  onRegenerate={handleRegenerate}
                />
              ))}
              {streaming && (
                <ChatMessage
                  message={{ id: 'streaming', role: 'assistant', content: streaming.content, toolTrace: streaming.toolActivity.map((t) => ({ name: t.name })) }}
                  isLast={false}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onRegenerate={() => {}}
                />
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mx-4 mb-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400 sm:mx-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSend} className="border-t border-border p-4 sm:p-6">
          <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-border bg-surface px-3 py-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message OpenClaw…"
              rows={1}
              className="max-h-40 flex-1 resize-none bg-transparent py-2 text-sm text-gray-100 outline-none placeholder:text-gray-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || !!streaming}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-accent to-accent-2 text-white transition-opacity disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
