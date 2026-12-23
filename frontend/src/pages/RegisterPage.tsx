import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { FormField } from '../components/common/FormField';
import { errorMessage } from '../services/api';
import { register as registerAccount } from '../services/auth.service';
import { registerSchema } from '../utils/validation';

export function RegisterPage() {
  const { state } = useLocation();
  const [confirmEmail, setConfirmEmail] = useState<string>();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const submit = handleSubmit(async ({ email, password }) => {
    try {
      if (await registerAccount({ email, password })) setConfirmEmail(email);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  if (confirmEmail) {
    return (
      <div role="status">
        <h1 className="mb-3 text-2xl font-medium">Check your email</h1>
        <p className="mb-6 wrap-anywhere text-muted">
          Open the link we sent to {confirmEmail} to confirm your account, then log in.
        </p>
        <Link to="/login" className="btn-primary w-full">
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <>
      <title>Create account | Gutech Personal Expense Tracker</title>
      <h1 className="text-2xl font-medium">Create an account</h1>
      <p className="mt-1 mb-6 text-muted">Start tracking your income and expenses.</p>
      <form noValidate onSubmit={submit} className="space-y-4">
        <FormField label="Email" error={errors.email?.message}>
          {(props) => <input {...props} type="email" autoComplete="email" className="field" {...register('email')} />}
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          {(props) => (
            <input {...props} type="password" autoComplete="new-password" className="field" {...register('password')} />
          )}
        </FormField>
        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          {(props) => (
            <input
              {...props}
              type="password"
              autoComplete="new-password"
              className="field"
              {...register('confirmPassword')}
            />
          )}
        </FormField>
        {errors.root?.message && <ErrorMessage message={errors.root.message} />}
        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already registered?{' '}
        <Link to="/login" state={state} className="font-medium text-accent underline">
          Log in
        </Link>
      </p>
    </>
  );
}
