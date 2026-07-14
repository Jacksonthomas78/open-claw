import { getDecryptedFields } from '../../keyStore.js';

export const weatherTool = {
  id: 'weather',
  name: 'Weather',
  description: 'Get the current weather for a city. Requires the user to have connected an OpenWeather API key.',
  parameters: {
    type: 'object',
    properties: {
      city: { type: 'string', description: 'City name, e.g. "London" or "New York"' },
    },
    required: ['city'],
  },
  async execute({ city }, { userId }) {
    const fields = getDecryptedFields(userId, 'openweather');
    if (!fields?.apiKey) {
      return { error: 'No OpenWeather API key connected. Add one on the API Keys page to enable this tool.' };
    }
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${encodeURIComponent(fields.apiKey)}`;
    const res = await fetch(url);
    const body = await res.json();
    if (!res.ok) return { error: body?.message || `OpenWeather returned ${res.status}` };
    return {
      city: body.name,
      description: body.weather?.[0]?.description,
      temperatureC: body.main?.temp,
      feelsLikeC: body.main?.feels_like,
      humidity: body.main?.humidity,
      windSpeedMs: body.wind?.speed,
    };
  },
};
