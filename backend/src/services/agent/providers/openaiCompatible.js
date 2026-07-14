import { forEachSseEvent } from '../sse.js';

// Works for any provider that speaks the OpenAI chat-completions wire format:
// OpenAI, Groq, OpenRouter, Mistral, DeepSeek all qualify.
function buildMessages(systemPrompt, history) {
  const messages = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  for (const m of history) {
    if (m.role === 'tool') {
      messages.push({ role: 'tool', tool_call_id: m.toolCallId, content: m.content });
    } else if (m.role === 'assistant' && m.toolCalls?.length) {
      messages.push({
        role: 'assistant',
        content: m.content || null,
        tool_calls: m.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: { name: tc.name, arguments: tc.arguments },
        })),
      });
    } else {
      messages.push({ role: m.role, content: m.content });
    }
  }
  return messages;
}

export function makeOpenAiCompatibleProvider(baseUrl, extraHeaders = {}) {
  return {
    supportsTools: true,
    async streamChat({ apiKey, model, systemPrompt, history, temperature, topP, maxTokens, frequencyPenalty, presencePenalty, tools, onToken }) {
      const body = {
        model,
        messages: buildMessages(systemPrompt, history),
        stream: true,
        temperature,
        top_p: topP,
        max_tokens: maxTokens,
        frequency_penalty: frequencyPenalty,
        presence_penalty: presencePenalty,
      };
      if (tools?.length) body.tools = tools;

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          ...extraHeaders,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok || !res.body) {
        let detail;
        try {
          detail = (await res.json())?.error?.message;
        } catch {
          detail = await res.text().catch(() => null);
        }
        throw new Error(detail || `Provider returned ${res.status}`);
      }

      let content = '';
      const toolCallsByIndex = {};
      let finishReason = null;

      await forEachSseEvent(res, async (payload) => {
        if (payload === '[DONE]') return;
        let json;
        try {
          json = JSON.parse(payload);
        } catch {
          return;
        }
        const choice = json.choices?.[0];
        if (!choice) return;
        const delta = choice.delta || {};
        if (delta.content) {
          content += delta.content;
          onToken?.(delta.content);
        }
        if (delta.tool_calls) {
          for (const tc of delta.tool_calls) {
            const idx = tc.index ?? 0;
            if (!toolCallsByIndex[idx]) toolCallsByIndex[idx] = { id: tc.id, name: '', arguments: '' };
            if (tc.id) toolCallsByIndex[idx].id = tc.id;
            if (tc.function?.name) toolCallsByIndex[idx].name += tc.function.name;
            if (tc.function?.arguments) toolCallsByIndex[idx].arguments += tc.function.arguments;
          }
        }
        if (choice.finish_reason) finishReason = choice.finish_reason;
      });

      const toolCalls = Object.values(toolCallsByIndex);
      return { content, toolCalls, finishReason };
    },
  };
}
