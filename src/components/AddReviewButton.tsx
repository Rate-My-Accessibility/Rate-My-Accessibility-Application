'use client';

import AddReviewForm from '@/components/AddReviewForm';
import { Button, Modal } from 'react-bootstrap';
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
      <Modal.Header closeButton>
        <Modal.Title>Sign in to add a review</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <SignInForm
          idPrefix="modal-signin"
          signupHref={signupHref}
          onSuccess={() => router.refresh()}
        />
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


