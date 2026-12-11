'use client';

import { Button, Modal } from 'react-bootstrap';
import { useState } from 'react';
import dynamic from 'next/dynamic';

const ViewSuggestMap = dynamic(() => import('@/components/ViewSuggestMap'), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

type ButtonProps = {
  latitude: number;
  longitude: number;
};

const ViewSuggestMapButton = ({ latitude, longitude } : ButtonProps ) => {
  const [show, setShow] = useState(false);

  return (
    <>
        <Button className="auth-button" onClick={() => setShow(true)}>
            View on map
        </Button>

        <Modal 
          show={show} 
          onHide={() => setShow(false)} 
          centered
          dialogClassName="fixed-modal view-suggest-map-modal"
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


