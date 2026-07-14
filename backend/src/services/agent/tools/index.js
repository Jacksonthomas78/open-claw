import { calculatorTool } from './calculator.js';
import { weatherTool } from './weather.js';
import { searchTool } from './search.js';

export const BUILTIN_TOOLS = [calculatorTool, weatherTool, searchTool];

export function getTool(id) {
  return BUILTIN_TOOLS.find((t) => t.id === id);
}

export function toOpenAiToolSchema(tools) {
  return tools.map((t) => ({
    type: 'function',
    function: { name: t.id, description: t.description, parameters: t.parameters },
  }));
}

export function toAnthropicToolSchema(tools) {
  return tools.map((t) => ({
    name: t.id,
    description: t.description,
    input_schema: t.parameters,
  }));
}
