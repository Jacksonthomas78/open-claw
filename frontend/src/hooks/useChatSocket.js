import { useEffect, useRef, useState, useCallback } from 'react';

export function useChatSocket(onEvent) {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    const token = localStorage.getItem('openclaw_token');
    if (!token) return;

    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${location.host}/ws/chat?token=${encodeURIComponent(token)}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      try {
        onEventRef.current(JSON.parse(event.data));
      } catch {
        /* ignore malformed frame */
      }
    };

    return () => ws.close();
  }, []);

  const sendMessage = useCallback((chatId, content, requestId) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ chatId, content, requestId }));
      return true;
    }
    return false;
  }, []);

  const sendRegenerate = useCallback((chatId, requestId) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'regenerate', chatId, requestId }));
      return true;
    }
    return false;
  }, []);

  return { connected, sendMessage, sendRegenerate };
}
