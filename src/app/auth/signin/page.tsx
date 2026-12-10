'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, Col, Container, Row } from 'react-bootstrap';
import SignInForm from '@/components/SignInForm';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const signupHref = query ? `/auth/signup?${query}` : '/auth/signup';

  function handleSuccess() {
    const callbackUrl = searchParams.get('callbackUrl');
    const target = new URL(
      callbackUrl ?? '/',
      window.location.origin,
    );

    router.push(
      target.origin === window.location.origin ? target.href : '/',
    );

    router.refresh();
  }

  return (
    <main className="rma-auth-page">
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={8} lg={5}>

            <Card className="rma-auth-card">

              <div className="rma-auth-header">
                <span className="rma-auth-label">
                  Rate My Accessibility
                </span>

                <h1>Sign In</h1>

                <p className="mt-2 mb-0">
                  Welcome back to Rate My Accessibility.
                </p>
              </div>

              <Card.Body>
                <SignInForm
                  onSuccess={handleSuccess}
                  signupHref={signupHref}
                />
              </Card.Body>

            </Card>

          </Col>
        </Row>
      </Container>
    </main>
  );
}

export default function SignIn() {
  return (
    <Suspense fallback={
      <main className="rma-auth-page text-center">
        Loading…
      </main>
    }>
      <SignInContent />
    </Suspense>
  );
}