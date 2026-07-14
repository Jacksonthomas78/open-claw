import { makeOpenAiCompatibleProvider } from './openaiCompatible.js';
import { anthropicProvider } from './anthropic.js';
import { geminiProvider } from './gemini.js';

export const CHAT_PROVIDERS = {
  openai: makeOpenAiCompatibleProvider('https://api.openai.com/v1'),
  groq: makeOpenAiCompatibleProvider('https://api.groq.com/openai/v1'),
  openrouter: makeOpenAiCompatibleProvider('https://openrouter.ai/api/v1', {
    'HTTP-Referer': 'https://openclaw.local',
    'X-Title': 'OpenClaw Personal AI Assistant',
  }),
  mistral: makeOpenAiCompatibleProvider('https://api.mistral.ai/v1'),
  deepseek: makeOpenAiCompatibleProvider('https://api.deepseek.com/v1'),
  anthropic: anthropicProvider,
  gemini: geminiProvider,
};

export const MODEL_CATALOG = {
  openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-4.1', 'o3-mini'],
  anthropic: ['claude-sonnet-5', 'claude-opus-4-8', 'claude-haiku-4-5-20251001'],
  gemini: ['gemini-2.5-pro', 'gemini-2.5-flash'],
  groq: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
  openrouter: ['openrouter/auto', 'meta-llama/llama-3.3-70b-instruct', 'qwen/qwen-2.5-72b-instruct', 'microsoft/phi-4'],
  mistral: ['mistral-large-latest', 'mistral-small-latest'],
  deepseek: ['deepseek-chat', 'deepseek-reasoner'],
};

export function getChatProvider(providerId) {
  return CHAT_PROVIDERS[providerId];
}
