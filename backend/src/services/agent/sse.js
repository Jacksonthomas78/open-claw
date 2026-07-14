// Parses a fetch() response body into Server-Sent-Events `data:` payloads.
// Calls onData(payloadString) for every event; caller decides how to parse/JSON.parse it.
export async function forEachSseEvent(response, onData) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop();
    for (const part of parts) {
      const lines = part.split('\n').filter((l) => l.startsWith('data:'));
      for (const line of lines) {
        const payload = line.slice(5).trim();
        if (payload) await onData(payload);
      }
    }
  }
}
