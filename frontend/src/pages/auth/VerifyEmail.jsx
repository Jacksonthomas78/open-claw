import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../components/common/AuthLayout';
import Button from '../../components/common/Button';
import { authApi } from '../../api/endpoints';
import { apiErrorMessage } from '../../api/client';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState('verifying');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setError('Missing verification token');
      return;
    }
    authApi
      .verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error');
        setError(apiErrorMessage(err, 'Verification failed'));
      });
  }, [token]);

  return (
    <AuthLayout title="Email verification">
      {status === 'verifying' && <p className="text-sm text-gray-300">Verifying your email…</p>}
      {status === 'success' && (
        <>
          <p className="text-sm text-emerald-400">Your email has been verified successfully.</p>
          <Button className="mt-6 w-full" onClick={() => navigate('/dashboard')}>
            Continue to dashboard
          </Button>
        </>
      )}
      {status === 'error' && (
        <>
          <p className="text-sm text-red-400">{error}</p>
          <p className="mt-4 text-center text-sm text-gray-400">
            <Link to="/login" className="text-accent hover:underline">
              Back to sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
