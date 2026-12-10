'use client';

import AddReviewForm from '@/components/AddReviewForm';
import { Button, Modal, Card } from 'react-bootstrap';
import { useState, Suspense } from 'react';
import { MapFeature } from '@/lib/types';
import SignInForm from '@/components/SignInForm';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useSession } from 'next-auth/react';


type ReviewButtonProps = {
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
};

const SignInPrompt = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const here = query ? `${pathname}?${query}` : pathname;
  const signupHref = `/auth/signup?callbackUrl=${encodeURIComponent(here)}`;

  return (
    <>
    <Modal.Header
      closeButton
      closeVariant="white"
      className="rma-modal-close border-0 p-0"
    />
    <Modal.Body className="p-0">
      <Card className="rma-auth-card">
        <div className="rma-auth-header">
          <h2>Sign In To Add A Review</h2>
        </div>

        <Card.Body>
          <SignInForm
            idPrefix="modal-signin"
            signupHref={signupHref}
            onSuccess={() => router.refresh()}
          />
        </Card.Body>
      </Card>
    </Modal.Body>
    </>
  );
};

const AddReviewButton = ({ feature, aspects } : ReviewButtonProps ) => {
  const [show, setShow] = useState(false);
  const { status } = useSession();

  return (
    <>
        <Button onClick={() => setShow(true)}>
            Add Review
        </Button>

        <Modal 
          show={show} 
          onHide={() => setShow(false)} 
          centered
          dialogClassName={status === 'unauthenticated' ? '' : 'fixed-modal'}
        >
          {status === 'loading' && (
            <Modal.Body><LoadingSpinner /></Modal.Body>
          )}
          {status === 'unauthenticated' && (
            <Suspense fallback={<Modal.Body><LoadingSpinner /></Modal.Body>}>
              <SignInPrompt />
            </Suspense> 
          )}
          {status === 'authenticated' && (
            <AddReviewForm
              feature={feature}
              aspects={aspects}
              onCancel={() => setShow(false)}
            />
          )}
        </Modal>
    </>
  );
};

export default AddReviewButton;


