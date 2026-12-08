'use client';

import PasswordInput from '@/components/PasswordInput';

import { useState, Suspense, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';

function SignInContent() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const signupHref = query ? `/auth/signup?${query}` : '/auth/signup';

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

      const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl');
      const target = new URL(callbackUrl ?? '/', window.location.origin);

      router.push(target.origin === window.location.origin ? target.href : '/');
      router.refresh();
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main><Container className="py-4"><Row className="justify-content-center"><Col xs={12} md={8} lg={5}>
      <Card>
        <h1 className="text-center">Sign In</h1>
        <Card.Body>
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
      </Card.Body><Card.Footer>
        <div>Need an account? <Link href={signupHref}>Sign up</Link></div>
        <div>Already registered but unverified? <Link href={signupHref}>Verify your email</Link></div>
      </Card.Footer></Card>
    </Col></Row></Container></main>
  );
}

export default function SignIn() {
  return (
    <Suspense fallback={<main className="text-center py-4">Loading…</main>}>
      <SignInContent />
    </Suspense>
  );
}