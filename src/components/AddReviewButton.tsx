'use client';

import AddReviewForm from '@/components/AddReviewForm';
import { Button, Modal } from 'react-bootstrap';
import { useState } from 'react';
import { MapFeature } from '@/lib/types';

type ReviewButtonProps = {
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
};

const AddReviewButton = ({ feature, aspects } : ReviewButtonProps ) => {
  const [show, setShow] = useState(false);

  return (
    <>
        <Button onClick={() => setShow(true)}>
            Add Review
        </Button>

        <Modal 
          show={show} 
          onHide={() => setShow(false)} 
          centered
          dialogClassName="fixed-modal"
        >
          <AddReviewForm feature={feature} aspects={aspects} onCancel={() => setShow(false)} />
        </Modal>
    </>
  );
};

export default AddReviewButton;


