import { getDecryptedFields } from '../../keyStore.js';

async function searchWithTavily(apiKey, query) {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey, query, max_results: 5 }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error || `Tavily returned ${res.status}`);
  return (body.results || []).map((r) => ({ title: r.title, url: r.url, snippet: r.content }));
}

async function searchWithSerper(apiKey, query) {
  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: query }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.message || `Serper returned ${res.status}`);
  return (body.organic || []).slice(0, 5).map((r) => ({ title: r.title, url: r.link, snippet: r.snippet }));
}

async function searchWithBrave(apiKey, query) {
  const res = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}`, {
    headers: { 'X-Subscription-Token': apiKey, Accept: 'application/json' },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.message || `Brave Search returned ${res.status}`);
  return (body.web?.results || []).slice(0, 5).map((r) => ({ title: r.title, url: r.url, snippet: r.description }));
}

export const searchTool = {
  id: 'web_search',
  name: 'Web Search',
  description: 'Search the web for current information. Uses whichever of Tavily / Serper / Brave Search the user has connected, in that order of preference.',
  parameters: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'The search query' },
    },
    required: ['query'],
  },
  async execute({ query }, { userId }) {
    const tavily = getDecryptedFields(userId, 'tavily');
    if (tavily?.apiKey) return { provider: 'tavily', results: await searchWithTavily(tavily.apiKey, query) };

    const serper = getDecryptedFields(userId, 'serper');
    if (serper?.apiKey) return { provider: 'serper', results: await searchWithSerper(serper.apiKey, query) };

    const brave = getDecryptedFields(userId, 'brave_search');
    if (brave?.apiKey) return { provider: 'brave_search', results: await searchWithBrave(brave.apiKey, query) };

    return { error: 'No search provider connected. Add a Tavily, Serper, or Brave Search API key on the API Keys page.' };
  },
};
