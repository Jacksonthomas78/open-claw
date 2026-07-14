import { forEachSseEvent } from '../sse.js';

function buildContents(history) {
  // Gemini has no first-class tool-result role in this MVP; tool loops are
  // not wired up for Gemini yet, so tool-related history entries are skipped.
  return history
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || '' }],
    }));
}

export const geminiProvider = {
  supportsTools: false,
  async streamChat({ apiKey, model, systemPrompt, history, temperature, topP, topK, maxTokens, onToken }) {
    const body = {
      contents: buildContents(history),
      generationConfig: {
        temperature,
        topP,
        topK,
        maxOutputTokens: maxTokens,
      },
    };
    if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok || !res.body) {
      let detail;
      try {
        detail = (await res.json())?.error?.message;
      } catch {
        detail = await res.text().catch(() => null);
      }
      throw new Error(detail || `Gemini returned ${res.status}`);
    }

    let content = '';
    let finishReason = null;
    await forEachSseEvent(res, async (payload) => {
      let json;
      try {
        json = JSON.parse(payload);
      } catch {
        return;
      }
      const candidate = json.candidates?.[0];
      const text = candidate?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (text) {
        content += text;
        onToken?.(text);
      }
      if (candidate?.finishReason) finishReason = candidate.finishReason;
    });

    return { content, toolCalls: [], finishReason };
  },
};
