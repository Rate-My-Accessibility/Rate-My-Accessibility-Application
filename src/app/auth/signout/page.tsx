'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import {
  Button,
  Card,
  Col,
  Container,
  Row,
} from 'react-bootstrap';
import { BoxArrowRight } from 'react-bootstrap-icons';

/** The sign out confirmation page. */
const SignOut = () => {
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    if (busy) return;

    setBusy(true);

    try {
      await signOut({
        callbackUrl: '/',
        redirect: true,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="rma-auth-page" id="signout-page">
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={8} lg={5}>

            <Card className="rma-auth-card">

              <div className="rma-auth-header">
                <span className="rma-auth-label">
                  Rate My Accessibility
                </span>

                <h1>Sign Out</h1>

                <p className="mt-2 mb-0">
                  Manage your account session.
                </p>
              </div>

              <Card.Body>

                <div className="text-center py-3">
                  <BoxArrowRight
                    size={48}
                    className="mb-3 rma-auth-icon"
                    aria-hidden="true"
                  />

                  <h4>Do you want to sign out?</h4>

                  <p className="rma-auth-muted mb-3">
                    You can sign back in at any time to continue
                    exploring and reviewing accessibility features.
                  </p>
                </div>

                <Row className="g-2">
                  <Col xs={6}>
                    <Button
                      className="auth-button w-100"
                      onClick={handleSignOut}
                      disabled={busy}
                    >
                      {busy ? 'Signing out…' : 'Sign Out'}
                    </Button>
                  </Col>

                  <Col xs={6}>
                    <Button
                      className="auth-button w-100"
                      href="/"
                    >
                      Cancel
                    </Button>
                  </Col>
                </Row>

              </Card.Body>

            </Card>

          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default SignOut;
