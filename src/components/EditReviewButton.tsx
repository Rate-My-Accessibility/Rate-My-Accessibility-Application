'use client';

import EditReviewForm from '@/components/EditReviewForm';
import { Button, Modal } from 'react-bootstrap';
import { useState } from 'react';
import { MapFeature } from '@/lib/types';
import { Review } from '@prisma/client';

type ReviewButtonProps = {
  review: Review;
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
};

const EditReviewButton = ({ review, feature, aspects } : ReviewButtonProps ) => {
  const [show, setShow] = useState(false);

  return (
    <>
        <Button className='p-0' size='sm' variant='link' onClick={() => setShow(true)}>
          Edit Review
        </Button>

        <Modal 
          show={show} 
          onHide={() => setShow(false)} 
          centered
          dialogClassName="fixed-modal"
        >
          <EditReviewForm review={review} feature={feature} aspects={aspects} onCancel={() => setShow(false)} />
        </Modal>
    </>
  );
};

export default EditReviewButton;


