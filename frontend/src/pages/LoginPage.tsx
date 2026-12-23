import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { FormField } from '../components/common/FormField';
import { errorMessage } from '../services/api';
import { login } from '../services/auth.service';
import { loginSchema } from '../utils/validation';

export function LoginPage() {
  const { state } = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  // On success the session changes and AuthLayout leaves this page.
  const submit = handleSubmit(async (values) => {
    try {
      await login(values);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <>
      <title>Log in | Gutech Personal Expense Tracker</title>
      <h1 className="text-2xl font-bold">Log in</h1>
      <p className="mt-1 mb-6 text-muted">Welcome back. Enter your details to continue.</p>
      <form noValidate onSubmit={submit} className="space-y-4">
        <FormField label="Email" error={errors.email?.message}>
          {(props) => <input {...props} type="email" autoComplete="email" className="field" {...register('email')} />}
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          {(props) => (
            <input {...props} type="password" autoComplete="current-password" className="field" {...register('password')} />
          )}
        </FormField>
        {errors.root?.message && <ErrorMessage message={errors.root.message} />}
        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New here?{' '}
        <Link to="/register" state={state} className="font-semibold text-accent underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
