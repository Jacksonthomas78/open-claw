import { forEachSseEvent } from '../sse.js';

function buildMessages(history) {
  const messages = [];
  for (const m of history) {
    if (m.role === 'tool') {
      messages.push({
        role: 'user',
        content: [{ type: 'tool_result', tool_use_id: m.toolCallId, content: m.content }],
      });
    } else if (m.role === 'assistant' && m.toolCalls?.length) {
      const content = [];
      if (m.content) content.push({ type: 'text', text: m.content });
      for (const tc of m.toolCalls) {
        let input = {};
        try {
          input = JSON.parse(tc.arguments || '{}');
        } catch {
          input = {};
        }
        content.push({ type: 'tool_use', id: tc.id, name: tc.name, input });
      }
      messages.push({ role: 'assistant', content });
    } else {
      messages.push({ role: m.role, content: m.content });
    }
  }
  return messages;
}

export const anthropicProvider = {
  supportsTools: true,
  async streamChat({ apiKey, model, systemPrompt, history, temperature, topP, maxTokens, tools, onToken }) {
    const body = {
      model,
      messages: buildMessages(history),
      system: systemPrompt || undefined,
      max_tokens: maxTokens || 4096,
      temperature,
      top_p: topP,
      stream: true,
    };
    if (tools?.length) body.tools = tools;

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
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
      throw new Error(detail || `Anthropic returned ${res.status}`);
    }

    let content = '';
    const blocks = {};
    let finishReason = null;

    await forEachSseEvent(res, async (payload) => {
      let json;
      try {
        json = JSON.parse(payload);
      } catch {
        return;
      }
      if (json.type === 'content_block_start') {
        blocks[json.index] = json.content_block.type === 'tool_use'
          ? { type: 'tool_use', id: json.content_block.id, name: json.content_block.name, arguments: '' }
          : { type: 'text' };
      } else if (json.type === 'content_block_delta') {
        const block = blocks[json.index];
        if (json.delta.type === 'text_delta') {
          content += json.delta.text;
          onToken?.(json.delta.text);
        } else if (json.delta.type === 'input_json_delta' && block) {
          block.arguments += json.delta.partial_json;
        }
      } else if (json.type === 'message_delta') {
        finishReason = json.delta?.stop_reason || finishReason;
      }
    });

    const toolCalls = Object.values(blocks)
      .filter((b) => b.type === 'tool_use')
      .map((b) => ({ id: b.id, name: b.name, arguments: b.arguments || '{}' }));

    return { content, toolCalls, finishReason };
  },
};
