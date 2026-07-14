// Live "Test Connection" checks. Each function receives the decrypted field
// values for that provider and must resolve { ok, message }.

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  let body = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }
  return { res, body };
}

const testers = {
  async openai(fields) {
    const { res, body } = await fetchJson('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${fields.apiKey}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `OpenAI returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.data?.length ?? 0} models visible.` };
  },

  async anthropic(fields) {
    const { res, body } = await fetchJson('https://api.anthropic.com/v1/models', {
      headers: { 'x-api-key': fields.apiKey, 'anthropic-version': '2023-06-01' },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `Anthropic returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.data?.length ?? 0} models visible.` };
  },

  async gemini(fields) {
    const { res, body } = await fetchJson(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(fields.apiKey)}`
    );
    if (!res.ok) return { ok: false, message: body?.error?.message || `Gemini returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.models?.length ?? 0} models visible.` };
  },

  async groq(fields) {
    const { res, body } = await fetchJson('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${fields.apiKey}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `Groq returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.data?.length ?? 0} models visible.` };
  },

  async openrouter(fields) {
    const { res, body } = await fetchJson('https://openrouter.ai/api/v1/auth/key', {
      headers: { Authorization: `Bearer ${fields.apiKey}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `OpenRouter returned ${res.status}` };
    return { ok: true, message: 'Connected to OpenRouter.' };
  },

  async mistral(fields) {
    const { res, body } = await fetchJson('https://api.mistral.ai/v1/models', {
      headers: { Authorization: `Bearer ${fields.apiKey}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `Mistral returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.data?.length ?? 0} models visible.` };
  },

  async deepseek(fields) {
    const { res, body } = await fetchJson('https://api.deepseek.com/v1/models', {
      headers: { Authorization: `Bearer ${fields.apiKey}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `DeepSeek returned ${res.status}` };
    return { ok: true, message: `Connected. ${body?.data?.length ?? 0} models visible.` };
  },

  async openweather(fields) {
    const { res, body } = await fetchJson(
      `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${encodeURIComponent(fields.apiKey)}`
    );
    if (!res.ok) return { ok: false, message: body?.message || `OpenWeather returned ${res.status}` };
    return { ok: true, message: 'Connected to OpenWeather.' };
  },

  async tavily(fields) {
    const { res, body } = await fetchJson('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: fields.apiKey, query: 'connection test', max_results: 1 }),
    });
    if (!res.ok) return { ok: false, message: body?.error || `Tavily returned ${res.status}` };
    return { ok: true, message: 'Connected to Tavily.' };
  },

  async serper(fields) {
    const { res, body } = await fetchJson('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'X-API-KEY': fields.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: 'connection test' }),
    });
    if (!res.ok) return { ok: false, message: body?.message || `Serper returned ${res.status}` };
    return { ok: true, message: 'Connected to Serper.' };
  },

  async brave_search(fields) {
    const { res, body } = await fetchJson('https://api.search.brave.com/res/v1/web/search?q=test', {
      headers: { 'X-Subscription-Token': fields.apiKey, Accept: 'application/json' },
    });
    if (!res.ok) return { ok: false, message: body?.message || `Brave Search returned ${res.status}` };
    return { ok: true, message: 'Connected to Brave Search.' };
  },

  async github(fields) {
    const { res, body } = await fetchJson('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${fields.token}`, 'User-Agent': 'openclaw-assistant' },
    });
    if (!res.ok) return { ok: false, message: body?.message || `GitHub returned ${res.status}` };
    return { ok: true, message: `Connected as ${body?.login ?? 'unknown user'}.` };
  },

  async notion(fields) {
    const { res, body } = await fetchJson('https://api.notion.com/v1/users/me', {
      headers: { Authorization: `Bearer ${fields.integrationToken}`, 'Notion-Version': '2022-06-28' },
    });
    if (!res.ok) return { ok: false, message: body?.message || `Notion returned ${res.status}` };
    return { ok: true, message: 'Connected to Notion.' };
  },

  async vercel(fields) {
    const { res, body } = await fetchJson('https://api.vercel.com/v2/user', {
      headers: { Authorization: `Bearer ${fields.token}` },
    });
    if (!res.ok) return { ok: false, message: body?.error?.message || `Vercel returned ${res.status}` };
    return { ok: true, message: `Connected as ${body?.user?.username ?? 'unknown user'}.` };
  },
};

export async function testProviderConnection(providerId, fields) {
  const tester = testers[providerId];
  if (!tester) {
    return {
      ok: true,
      liveChecked: false,
      message: 'Saved. Live connection testing is not yet implemented for this provider, so only the presence of required fields was validated.',
    };
  }
  try {
    const result = await tester(fields);
    return { ...result, liveChecked: true };
  } catch (err) {
    return { ok: false, liveChecked: true, message: err.message || 'Connection test failed' };
  }
}
