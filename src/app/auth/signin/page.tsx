'use client';

import PasswordInput from '@/components/PasswordInput';

import { useState, Suspense, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import SignInForm from '@/components/SignInForm';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const signupHref = query ? `/auth/signup?${query}` : '/auth/signup';

  function handleSuccess() {
    const callbackUrl = searchParams.get('callbackUrl');
    const target = new URL(callbackUrl ?? '/', window.location.origin);
    router.push(target.origin === window.location.origin ? target.href : '/');
    router.refresh();
  }

  return (
    <main>
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={8} lg={5}>
            <Card>
              <h1 className="text-center">Sign In</h1>
              <Card.Body>
               <SignInForm onSuccess={handleSuccess} signupHref={signupHref}/>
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
    <Suspense fallback={<main className="text-center py-4">Loading…</main>}>
      <SignInContent />
    </Suspense>
  );
}