// Central catalog of every provider the API Key Manager can store credentials for.
// `fields` describes the inputs the frontend should render for that provider.
// `testable: true` means services/providerTest.js has a real live-connection check;
// otherwise Test Connection only validates the fields were supplied (format check).

const secretField = (key = 'apiKey', label = 'API Key') => ({ key, label, secret: true });
const textField = (key, label) => ({ key, label, secret: false });

export const PROVIDERS = [
  // ---- LLM providers ----
  { id: 'openai', name: 'OpenAI', category: 'LLM', description: 'GPT-4o, GPT-4.1, o-series reasoning models', fields: [secretField()], testable: true },
  { id: 'anthropic', name: 'Anthropic', category: 'LLM', description: 'Claude family models', fields: [secretField()], testable: true },
  { id: 'gemini', name: 'Google Gemini', category: 'LLM', description: 'Gemini 2.x models', fields: [secretField()], testable: true },
  { id: 'groq', name: 'Groq', category: 'LLM', description: 'Ultra-fast Llama/Mixtral inference', fields: [secretField()], testable: true },
  { id: 'openrouter', name: 'OpenRouter', category: 'LLM', description: 'Unified router across many model providers', fields: [secretField()], testable: true },
  { id: 'mistral', name: 'Mistral', category: 'LLM', description: 'Mistral / Mixtral hosted models', fields: [secretField()], testable: true },
  { id: 'together', name: 'Together AI', category: 'LLM', description: 'Open-weight model hosting', fields: [secretField()], testable: false },
  { id: 'deepseek', name: 'DeepSeek', category: 'LLM', description: 'DeepSeek chat & reasoning models', fields: [secretField()], testable: true },
  { id: 'perplexity', name: 'Perplexity', category: 'LLM', description: 'Search-grounded chat models', fields: [secretField()], testable: false },
  { id: 'fireworks', name: 'Fireworks AI', category: 'LLM', description: 'Fast open-model inference', fields: [secretField()], testable: false },
  { id: 'cohere', name: 'Cohere', category: 'LLM', description: 'Command models & embeddings', fields: [secretField()], testable: false },

  // ---- Voice / speech ----
  { id: 'elevenlabs', name: 'ElevenLabs', category: 'Voice', description: 'Text-to-speech & voice cloning', fields: [secretField()], testable: false },
  { id: 'assemblyai', name: 'AssemblyAI', category: 'Voice', description: 'Speech-to-text transcription', fields: [secretField()], testable: false },
  { id: 'deepgram', name: 'Deepgram', category: 'Voice', description: 'Real-time speech recognition', fields: [secretField()], testable: false },
  { id: 'cartesia', name: 'Cartesia', category: 'Voice', description: 'Low-latency voice generation', fields: [secretField()], testable: false },

  // ---- Search / data ----
  { id: 'openweather', name: 'OpenWeather', category: 'Data', description: 'Weather data API', fields: [secretField()], testable: true },
  { id: 'serper', name: 'Serper', category: 'Data', description: 'Google Search API', fields: [secretField()], testable: true },
  { id: 'tavily', name: 'Tavily', category: 'Data', description: 'AI-optimized web search', fields: [secretField()], testable: true },
  { id: 'brave_search', name: 'Brave Search', category: 'Data', description: 'Privacy-first web search API', fields: [secretField()], testable: true },
  { id: 'google_maps', name: 'Google Maps', category: 'Data', description: 'Maps, places & geocoding', fields: [secretField()], testable: false },

  // ---- Productivity ----
  { id: 'google_calendar', name: 'Google Calendar', category: 'Productivity', description: 'Calendar events & scheduling', fields: [secretField('accessToken', 'OAuth Access Token')], testable: false },
  { id: 'google_drive', name: 'Google Drive', category: 'Productivity', description: 'File storage & documents', fields: [secretField('accessToken', 'OAuth Access Token')], testable: false },
  { id: 'gmail', name: 'Gmail', category: 'Productivity', description: 'Send & read email', fields: [secretField('accessToken', 'OAuth Access Token')], testable: false },
  { id: 'slack', name: 'Slack', category: 'Productivity', description: 'Send messages & read channels', fields: [secretField('botToken', 'Bot Token')], testable: false },
  { id: 'discord', name: 'Discord', category: 'Productivity', description: 'Bot messaging integration', fields: [secretField('botToken', 'Bot Token')], testable: false },
  { id: 'notion', name: 'Notion', category: 'Productivity', description: 'Pages & databases integration', fields: [secretField('integrationToken', 'Integration Token')], testable: true },

  // ---- Dev tools ----
  { id: 'github', name: 'GitHub', category: 'Developer', description: 'Repos, issues & pull requests', fields: [secretField('token', 'Personal Access Token')], testable: true },
  { id: 'gitlab', name: 'GitLab', category: 'Developer', description: 'Repos & CI pipelines', fields: [secretField('token', 'Personal Access Token')], testable: false },

  // ---- Databases / vector stores ----
  { id: 'supabase', name: 'Supabase', category: 'Database', description: 'Postgres backend-as-a-service', fields: [textField('url', 'Project URL'), secretField('serviceKey', 'Service Role Key')], testable: false },
  { id: 'pinecone', name: 'Pinecone', category: 'Vector DB', description: 'Managed vector database', fields: [secretField(), textField('environment', 'Environment')], testable: false },
  { id: 'qdrant', name: 'Qdrant', category: 'Vector DB', description: 'Vector search engine', fields: [textField('url', 'Cluster URL'), secretField()], testable: false },
  { id: 'weaviate', name: 'Weaviate', category: 'Vector DB', description: 'Vector database with hybrid search', fields: [textField('url', 'Cluster URL'), secretField()], testable: false },
  { id: 'chroma', name: 'Chroma', category: 'Vector DB', description: 'Embedded/self-hosted vector store', fields: [textField('url', 'Server URL')], testable: false },
  { id: 'redis', name: 'Redis', category: 'Database', description: 'Cache & key-value store', fields: [textField('url', 'Connection URL')], testable: false },
  { id: 'mongodb_atlas', name: 'MongoDB Atlas', category: 'Database', description: 'Managed MongoDB cluster', fields: [secretField('connectionString', 'Connection String')], testable: false },
  { id: 'firebase', name: 'Firebase', category: 'Database', description: 'App backend & realtime database', fields: [secretField('serviceAccountJson', 'Service Account JSON')], testable: false },
  { id: 'neon', name: 'Neon', category: 'Database', description: 'Serverless Postgres', fields: [secretField('connectionString', 'Connection String')], testable: false },

  // ---- Communication ----
  { id: 'twilio', name: 'Twilio', category: 'Communication', description: 'SMS, voice & messaging', fields: [textField('accountSid', 'Account SID'), secretField('authToken', 'Auth Token')], testable: false },
  { id: 'whatsapp_cloud', name: 'WhatsApp Cloud API', category: 'Communication', description: 'WhatsApp business messaging', fields: [secretField('accessToken', 'Access Token'), textField('phoneNumberId', 'Phone Number ID')], testable: false },

  // ---- Payments ----
  { id: 'stripe', name: 'Stripe', category: 'Payments', description: 'Payments & subscriptions', fields: [secretField('secretKey', 'Secret Key')], testable: false },
  { id: 'razorpay', name: 'Razorpay', category: 'Payments', description: 'Payments for India', fields: [textField('keyId', 'Key ID'), secretField('keySecret', 'Key Secret')], testable: false },
  { id: 'paypal', name: 'PayPal', category: 'Payments', description: 'Global payments', fields: [textField('clientId', 'Client ID'), secretField('clientSecret', 'Client Secret')], testable: false },

  // ---- Cloud / infra ----
  { id: 'aws', name: 'AWS', category: 'Cloud', description: 'Amazon Web Services', fields: [textField('accessKeyId', 'Access Key ID'), secretField('secretAccessKey', 'Secret Access Key'), textField('region', 'Region')], testable: false },
  { id: 'azure', name: 'Azure', category: 'Cloud', description: 'Microsoft Azure', fields: [secretField('subscriptionKey', 'Subscription Key')], testable: false },
  { id: 'cloudflare', name: 'Cloudflare', category: 'Cloud', description: 'CDN, DNS & Workers', fields: [secretField('apiToken', 'API Token')], testable: false },
  { id: 'digitalocean', name: 'DigitalOcean', category: 'Cloud', description: 'VPS & app hosting', fields: [secretField('token', 'API Token')], testable: false },
  { id: 'vercel', name: 'Vercel', category: 'Cloud', description: 'Frontend hosting & deployment', fields: [secretField('token', 'API Token')], testable: true },
  { id: 'railway', name: 'Railway', category: 'Cloud', description: 'App hosting & deployment', fields: [secretField('token', 'API Token')], testable: false },
];

export function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id);
}
