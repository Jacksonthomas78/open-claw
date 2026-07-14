import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Calendar } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h2 className="mb-6 text-xl font-semibold text-white">Profile</h2>
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-2 text-xl font-semibold text-white">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-white">{user.name}</p>
            <div className="mt-1 flex items-center gap-2">
              <Badge tone="accent">
                <ShieldCheck className="h-3 w-3" /> {user.role}
              </Badge>
              <Badge tone={user.verified ? 'success' : 'warning'}>
                {user.verified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-border pt-6 text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Mail className="h-4 w-4" /> {user.email}
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Calendar className="h-4 w-4" /> Joined {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </div>
      </Card>
    </div>
  );
}
