import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, Globe2, Bell, ShieldCheck, ArrowUpRight } from 'lucide-react';
import Card from '../components/common/Card';
import { useTheme } from '../context/ThemeContext';

const TIMEZONES = Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['UTC'];
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Hindi', 'Japanese', 'Chinese'];

function Toggle({ checked, onChange }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <div className="h-5 w-9 rounded-full bg-white/10 transition-colors peer-checked:bg-accent" />
      <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
    </label>
  );
}

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [language, setLanguage] = useState(() => localStorage.getItem('openclaw_language') || 'English');
  const [timezone, setTimezone] = useState(
    () => localStorage.getItem('openclaw_timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone
  );
  const [notifications, setNotifications] = useState(
    () => localStorage.getItem('openclaw_notifications') !== 'false'
  );

  const updateLanguage = (v) => {
    setLanguage(v);
    localStorage.setItem('openclaw_language', v);
  };
  const updateTimezone = (v) => {
    setTimezone(v);
    localStorage.setItem('openclaw_timezone', v);
  };
  const updateNotifications = (v) => {
    setNotifications(v);
    localStorage.setItem('openclaw_notifications', String(v));
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h2 className="mb-6 text-xl font-semibold text-white">Settings</h2>

      <div className="space-y-4">
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Appearance</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Dark mode
            </div>
            <Toggle checked={theme === 'dark'} onChange={toggleTheme} />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Locale</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-300">
                <Globe2 className="h-3.5 w-3.5" /> Language
              </span>
              <select
                value={language}
                onChange={(e) => updateLanguage(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-300">Timezone</span>
              <select
                value={timezone}
                onChange={(e) => updateTimezone(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
                {TIMEZONES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Notifications</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Bell className="h-4 w-4" /> Product & agent notifications
            </div>
            <Toggle checked={notifications} onChange={(e) => updateNotifications(e.target.checked)} />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-300">Configuration</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Link to="/api-keys" className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-300 hover:bg-white/5">
              API Keys <ArrowUpRight className="h-3.5 w-3.5 text-gray-500" />
            </Link>
            <Link to="/agents" className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-300 hover:bg-white/5">
              Agent & Model <ArrowUpRight className="h-3.5 w-3.5 text-gray-500" />
            </Link>
            <Link to="/memory" className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-300 hover:bg-white/5">
              Memory <ArrowUpRight className="h-3.5 w-3.5 text-gray-500" />
            </Link>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Security
          </h3>
          <p className="text-sm text-gray-400">
            All connected API keys are encrypted at rest with AES-256-GCM and are never sent back to the browser
            in plain text. Passwords are hashed with bcrypt. Sessions use JWTs.
          </p>
        </Card>
      </div>
    </div>
  );
}
