'use client';

import PasswordInput from '@/components/PasswordInput';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Alert, Button, Form } from 'react-bootstrap';

type SignInFormProps = {
  onSuccess: () => void;
  signupHref: string;
  idPrefix?: string;
};

export default function SignInForm({ onSuccess, signupHref, idPrefix = 'signin' } : SignInFormProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const result = await signIn('credentials', {
        email: String(data.get('email') ?? '').trim().toLowerCase(),
        password: String(data.get('password') ?? ''),
        redirect: false,
      });
      if (!result || result.error) {
        setError('Sign-in failed. Check your email and password, and verify your email before signing in.');
        return;
      }
      onSuccess();
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
        {error && <Alert variant="danger" role="alert">{error}</Alert>}
        <Form method="post" onSubmit={handleSubmit}>
          <fieldset disabled={busy}>
            <Form.Group className="mb-3" controlId="signin-email">
              <Form.Label>Email</Form.Label>
              <Form.Control name="email" type="email" autoComplete="email" placeholder="you@hawaii.edu" required />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signin-password">
              <Form.Label>Password</Form.Label>
              <PasswordInput id="signin-password" label="Password" name="password" autoComplete="current-password" required />
            </Form.Group>
            <Button id="auth-signin" type="submit">{busy ? 'Signing in…' : 'Sign in'}</Button>
          </fieldset>
        </Form>
        <p className="mt-3 mb-0"><Link href="/auth/forgot-password">Forgot password?</Link></p>
        <div>Need an account? <Link href={signupHref}>Sign up</Link></div>
        <div>Already registered but unverified? <Link href={signupHref}>Verify your email</Link></div>
    </>
  );
}