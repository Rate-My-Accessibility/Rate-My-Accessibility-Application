'use client';

import PasswordInput from '@/components/PasswordInput';
import { useForm } from 'react-hook-form';
import { useSession } from 'next-auth/react';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import swal from 'sweetalert';
import { Card, Col, Container, Button, Form, Row } from 'react-bootstrap';
import { changePassword } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';

type ChangePasswordForm = {
  oldpassword: string;
  password: string;
  confirmPassword: string;
};

/** The change password page. */
const ChangePassword = () => {
  const { data: session, status } = useSession();
  const email = session?.user?.email || '';

  const validationSchema = Yup.object().shape({
    oldpassword: Yup.string()
      .required('Password is required'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters')
      .max(40, 'Password must not exceed 40 characters'),
    confirmPassword: Yup.string()
      .required('Confirm Password is required')
      .oneOf([Yup.ref('password'), ''], 'Confirm Password does not match'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>({
    resolver: yupResolver(validationSchema),
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    if (!email) {
      await swal('Sign in required', 'Please sign in first.', 'error');
      return;
    }

    try {
      await changePassword({
        email,
        currentPassword: data.oldpassword,
        password: data.password,
      });

      await swal({
        title: 'Password Changed',
        text: 'Your password has been changed.',
        icon: 'success',
        timer: 2000,
      });

      reset();
    } catch (error) {
      await swal(
        'Password change failed',
        error instanceof Error
          ? error.message
          : 'Could not change your password. Please try again.',
        'error',
      );
    }
  };

  if (status === 'loading') {
    return <LoadingSpinner />;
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

                <h1>Change Password</h1>

                <p className="mt-2 mb-0">
                  Update your password to keep your account secure.
                </p>
              </div>

              <Card.Body>
                <Form onSubmit={handleSubmit(onSubmit)}>
                  <fieldset disabled={isSubmitting}>

                    <Form.Group
                      className="mb-3"
                      controlId="change-old-password"
                    >
                      <Form.Label>Old Password</Form.Label>

                      <PasswordInput
                        id="change-old-password"
                        label="Current password"
                        autoComplete="current-password"
                        {...register('oldpassword')}
                        error={errors.oldpassword?.message}
                      />
                    </Form.Group>

                    <Form.Group
                      className="mb-3"
                      controlId="change-new-password"
                    >
                      <Form.Label>New Password</Form.Label>

                      <PasswordInput
                        id="change-new-password"
                        label="New password"
                        autoComplete="new-password"
                        {...register('password')}
                        error={errors.password?.message}
                      />
                    </Form.Group>

                    <Form.Group
                      className="mb-3"
                      controlId="change-confirm-password"
                    >
                      <Form.Label>Confirm Password</Form.Label>

                      <PasswordInput
                        id="change-confirm-password"
                        label="Confirm new password"
                        autoComplete="new-password"
                        {...register('confirmPassword')}
                        error={errors.confirmPassword?.message}
                      />
                    </Form.Group>

                    <Row className="g-2 mt-3">
                      <Col xs={8}>
                        <Button
                          id="auth-change"
                          type="submit"
                          className="auth-button w-100"
                        >
                          {isSubmitting
                            ? 'Changing password…'
                            : 'Change Password'}
                        </Button>
                      </Col>

                      <Col xs={4}>
                        <Button
                          id="auth-reset"
                          type="button"
                          className="auth-button w-100"
                          onClick={() => reset()}
                        >
                          Reset
                        </Button>
                      </Col>
                    </Row>

                  </fieldset>
                </Form>
              </Card.Body>

            </Card>

          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default ChangePassword;
