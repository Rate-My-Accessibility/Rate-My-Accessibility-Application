'use client';

import ViewSuggestMap from '@/components/ViewSuggestMap';
import { Button, Modal } from 'react-bootstrap';
import { useState } from 'react';

type ButtonProps = {
  latitude: number;
  longitude: number;
};

const ViewSuggestMapButton = ({ latitude, longitude } : ButtonProps ) => {
  const [show, setShow] = useState(false);

  return (
    <>
        <Button onClick={() => setShow(true)}>
            View on map
        </Button>

        <Modal 
          show={show} 
          onHide={() => setShow(false)} 
          centered
          dialogClassName="fixed-modal"
        >
            <Modal.Header closeButton>
                <Modal.Title>Close</Modal.Title>
            </Modal.Header>
            <Modal.Body>
            <div style={{ height: 400 }}>
                <ViewSuggestMap latitude={latitude} longitude={longitude} />
            </div>
            </Modal.Body>
        </Modal>
    </>
  );
};

export default ViewSuggestMapButton;


