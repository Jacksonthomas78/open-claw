import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/common/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { apiErrorMessage } from '../../api/client';

export default function Signup() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const onSubmit = async (values) => {
    setServerError('');
    setLoading(true);
    try {
      const data = await registerUser(values.name, values.email, values.password);
      if (data.devVerifyToken) {
        setDevToken(data.devVerifyToken);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setServerError(apiErrorMessage(err, 'Unable to create account'));
    } finally {
      setLoading(false);
    }
  };

  if (devToken) {
    return (
      <AuthLayout title="Verify your email" subtitle="One more step before you're in">
        <p className="text-sm text-gray-300">
          We&apos;ve created your account. No email provider is configured yet, so here&apos;s your
          verification link for local development:
        </p>
        <Link
          to={`/verify-email?token=${devToken}`}
          className="mt-4 block break-all rounded-xl border border-border bg-surface-2 p-3 text-xs text-accent hover:underline"
        >
          /verify-email?token={devToken}
        </Link>
        <Button className="mt-6 w-full" onClick={() => navigate('/dashboard')}>
          Continue to dashboard
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start building your personal AI assistant">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        <Input
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 8, message: 'Must be at least 8 characters' },
          })}
        />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            validate: (v) => v === watch('password') || 'Passwords do not match',
          })}
        />
        {serverError && <p className="text-sm text-red-400">{serverError}</p>}
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-400">
        Already have an account?{' '}
        <Link to="/login" className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
