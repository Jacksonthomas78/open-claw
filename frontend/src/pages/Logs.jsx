import { useEffect, useState } from 'react';
import { ScrollText, RefreshCw } from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import { logsApi } from '../api/endpoints';

const TYPE_TONES = {
  auth: 'accent',
  api_key: 'success',
  chat: 'neutral',
  error: 'danger',
};

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await logsApi.list();
    setLogs(data.logs);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Activity Logs</h2>
          <p className="mt-1 text-sm text-gray-400">A running record of auth, API key, and chat activity.</p>
        </div>
        <Button variant="secondary" onClick={load} loading={loading}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {logs.length === 0 && !loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ScrollText className="mb-3 h-10 w-10 text-gray-600" />
          <p className="text-sm text-gray-500">No activity yet.</p>
        </div>
      ) : (
        <Card className="divide-y divide-border">
          {logs.map((l) => (
            <div key={l.id} className="flex items-start gap-3 p-4">
              <Badge tone={TYPE_TONES[l.type] || 'neutral'} className="mt-0.5 shrink-0">
                {l.type}
              </Badge>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-200">{l.message}</p>
                <p className="mt-0.5 text-xs text-gray-500">{new Date(l.timestamp).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
