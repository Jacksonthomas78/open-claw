import { getChatProvider } from './providers/index.js';
import { getDecryptedFields } from '../keyStore.js';
import { BUILTIN_TOOLS, getTool, toOpenAiToolSchema, toAnthropicToolSchema } from './tools/index.js';

const OPENAI_STYLE_PROVIDERS = new Set(['openai', 'groq', 'openrouter', 'mistral', 'deepseek']);
const MAX_TOOL_ITERATIONS = 4;

function formatToolsForProvider(providerId, tools) {
  if (!tools.length) return undefined;
  if (OPENAI_STYLE_PROVIDERS.has(providerId)) return toOpenAiToolSchema(tools);
  if (providerId === 'anthropic') return toAnthropicToolSchema(tools);
  return undefined;
}

// OpenClawAgent is the single orchestrator every chat request runs through:
// it resolves the user's chosen model/provider, injects their stored API key,
// wires up enabled built-in tools, and drives the think -> call tool -> think loop.
export class OpenClawAgent {
  async runChat({ userId, history, config, onEvent }) {
    const provider = getChatProvider(config.provider);
    if (!provider) throw new Error(`Unknown or unsupported provider: ${config.provider}`);

    const creds = getDecryptedFields(userId, config.provider);
    if (!creds?.apiKey) {
      throw new Error(`No API key connected for ${config.provider}. Add one on the API Keys page.`);
    }

    const enabledTools = (config.enabledTools || [])
      .map((id) => getTool(id))
      .filter(Boolean);
    const tools = provider.supportsTools ? formatToolsForProvider(config.provider, enabledTools) : undefined;

    const workingHistory = [...history];
    let finalText = '';
    const toolTrace = [];

    for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration++) {
      const result = await provider.streamChat({
        apiKey: creds.apiKey,
        model: config.model,
        systemPrompt: config.systemPrompt,
        history: workingHistory,
        temperature: config.temperature,
        topP: config.topP,
        topK: config.topK,
        maxTokens: config.maxTokens,
        frequencyPenalty: config.frequencyPenalty,
        presencePenalty: config.presencePenalty,
        tools,
        onToken: (token) => onEvent({ type: 'token', token }),
      });

      finalText += result.content;

      if (!result.toolCalls?.length) {
        onEvent({ type: 'done', finishReason: result.finishReason });
        return { content: finalText, toolTrace };
      }

      workingHistory.push({ role: 'assistant', content: result.content, toolCalls: result.toolCalls });

      for (const tc of result.toolCalls) {
        let args = {};
        try {
          args = JSON.parse(tc.arguments || '{}');
        } catch {
          args = {};
        }
        onEvent({ type: 'tool_call', name: tc.name, args });
        const tool = getTool(tc.name);
        let toolResult;
        try {
          toolResult = tool ? await tool.execute(args, { userId }) : { error: `Unknown tool: ${tc.name}` };
        } catch (err) {
          toolResult = { error: err.message || 'Tool execution failed' };
        }
        onEvent({ type: 'tool_result', name: tc.name, result: toolResult });
        toolTrace.push({ name: tc.name, args, result: toolResult });
        workingHistory.push({ role: 'tool', toolCallId: tc.id, name: tc.name, content: JSON.stringify(toolResult) });
      }
    }

    onEvent({ type: 'done', finishReason: 'max_tool_iterations' });
    return { content: finalText, toolTrace };
  }

  listAvailableTools() {
    return BUILTIN_TOOLS.map((t) => ({ id: t.id, name: t.name, description: t.description }));
  }
}

export const openClawAgent = new OpenClawAgent();
