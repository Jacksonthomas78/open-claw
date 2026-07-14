import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/common/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { authApi } from '../../api/endpoints';
import { apiErrorMessage } from '../../api/client';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [devToken, setDevToken] = useState(null);
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    setServerError('');
    setLoading(true);
    try {
      const { data } = await authApi.forgotPassword(values.email);
      setDevToken(data.devResetToken || 'sent');
    } catch (err) {
      setServerError(apiErrorMessage(err, 'Unable to process request'));
    } finally {
      setLoading(false);
    }
  };

  if (devToken) {
    return (
      <AuthLayout title="Check your email" subtitle="If that account exists, a reset link was generated">
        {devToken !== 'sent' && (
          <Link
            to={`/reset-password?token=${devToken}`}
            className="mb-4 block break-all rounded-xl border border-border bg-surface-2 p-3 text-xs text-accent hover:underline"
          >
            /reset-password?token={devToken}
          </Link>
        )}
        <Button className="w-full" onClick={() => navigate('/login')}>
          Back to sign in
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        {serverError && <p className="text-sm text-red-400">{serverError}</p>}
        <Button type="submit" loading={loading} className="w-full">
          Send reset link
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-400">
        Remembered it?{' '}
        <Link to="/login" className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
