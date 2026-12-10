'use client';

import AddReviewForm from '@/components/AddReviewForm';
import EditReviewForm from '@/components/EditReviewForm';
import { Alert, Button, Modal, Card } from 'react-bootstrap';
import { useState, useEffect, Suspense } from 'react';
import { MapFeature } from '@/lib/types';
import type { Review } from '@prisma/client';
import SignInForm from '@/components/SignInForm';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useSession } from 'next-auth/react';
import { deleteReview, getCurrentUserReview } from '@/lib/dbActions';
import swal from 'sweetalert';


type ReviewButtonProps = {
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
  buttonClassName?: string;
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

type ExistingReviewPromptProps = {
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
};

const ExistingReviewPrompt = ({
  onEdit,
  onDelete,
  deleting,
}: ExistingReviewPromptProps) => (
  <Modal.Body className="p-0">
    <Card className="rma-auth-card">
      <div className="rma-auth-header">
        <h2>Review Already Submitted</h2>
      </div>
      <Card.Body>
        <p>You have already reviewed this feature. Would you like to edit your existing review or delete it?</p>
        <div className="d-flex flex-wrap gap-2">
          <Button type="button" className="auth-button" onClick={onEdit}>
            Edit Review
          </Button>
          <Button
            type="button"
            variant="outline-danger"
            onClick={onDelete}
            disabled={deleting}
          >
            {deleting ? 'Deleting…' : 'Delete Review'}
          </Button>
        </div>
      </Card.Body>
    </Card>
  </Modal.Body>
);

const AddReviewButton = ({ feature, aspects, buttonClassName = "map-feature-add-review" } : ReviewButtonProps ) => {
  const [show, setShow] = useState(false);
  const [existingReview, setExistingReview] = useState<Review | null>();
  const [lookupError, setLookupError] = useState('');
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!show || status !== 'authenticated') return;

    let active = true;
    getCurrentUserReview(feature.id)
      .then((review) => {
        if (active) setExistingReview(review);
      })
      .catch((error: unknown) => {
        if (active) {
          setLookupError(
            error instanceof Error
              ? error.message
              : 'Unable to check whether you have reviewed this feature.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, [feature.id, lookupAttempt, show, status]);

  const openModal = () => {
    setExistingReview(undefined);
    setLookupError('');
    setEditing(false);
    setShow(true);
  };

  const retryLookup = () => {
    setExistingReview(undefined);
    setLookupError('');
    setLookupAttempt((attempt) => attempt + 1);
  };

  const handleDelete = async () => {
    if (!existingReview || deleting) return;

    try {
      const confirmed = await swal({
        title: 'Delete your review?',
        text: 'This cannot be undone.',
        icon: 'warning',
        buttons: ['Cancel', 'Delete'],
        dangerMode: true,
      });
      if (!confirmed) return;

      setDeleting(true);
      await deleteReview(existingReview.id);
      await swal('Review deleted', 'Your review has been deleted.', 'success');
      setShow(false);
      router.refresh();
    } catch (error) {
      await swal(
        'Could not delete review',
        error instanceof Error ? error.message : 'Please try again.',
        'error',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
        <Button className={buttonClassName} onClick={openModal}>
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
          {status === 'authenticated' && lookupError && (
            <Modal.Body>
              <Alert variant="danger" role="alert">{lookupError}</Alert>
              <Button type="button" onClick={retryLookup}>Try again</Button>
            </Modal.Body>
          )}
          {status === 'authenticated' && !lookupError && existingReview === undefined && (
            <Modal.Body><LoadingSpinner /></Modal.Body>
          )}
          {status === 'authenticated' && existingReview === null && (
            <AddReviewForm
              feature={feature}
              aspects={aspects}
              onCancel={() => setShow(false)}
            />
          )}
          {status === 'authenticated' && existingReview && !editing && (
            <ExistingReviewPrompt
              onEdit={() => setEditing(true)}
              onDelete={handleDelete}
              deleting={deleting}
            />
          )}
          {status === 'authenticated' && existingReview && editing && (
            <EditReviewForm
              review={existingReview}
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


