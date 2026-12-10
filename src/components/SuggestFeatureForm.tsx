'use client';

import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import swal from 'sweetalert';
import { redirect } from 'next/navigation';
import { suggestFeature } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { SuggestFeatureSchema } from '@/lib/validationSchemas';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';

const onSubmit = async (data: { name: string; comments?: string; longitude: number; latitude: number; type: string; }) => {

  // console.log(`onSubmit data: ${JSON.stringify(data, null, 2)}`);
  await suggestFeature(data);
  swal('Success', 'Your feature has been suggested', 'success', {
    timer: 2000,
  });
};

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

const SuggestFeatureForm: React.FC = () => {
  const { status } = useSession();
  const router = useRouter();
  
  // console.log('AddStuffForm', status, session);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(SuggestFeatureSchema),
    defaultValues: {
        type: 'ELEVATOR',
        latitude: 21.2993,
        longitude: -157.8171,
  },
  });  


  const [lat, lng] = useWatch({ control, name: ['latitude', 'longitude'] });


  if (status === 'loading') {
    return <LoadingSpinner />;
  }
  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={7}>
          <Card className="rma-auth-card">
            <div className="rma-auth-header">
              <span className="rma-auth-label">Rate My Accessibility</span>
              <h1>Suggest a Feature</h1>
              <p className="mt-2 mb-0">Help us improve accessibility around campus.</p>
            </div>
            <Card.Body>
              <Form onSubmit={handleSubmit(onSubmit)}>
                <Form.Group>
                  <Form.Label>Name</Form.Label>
                  <input
                    type="text"
                    {...register('name')}
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  />
                  <div className="invalid-feedback">{errors.name?.message}</div>
                </Form.Group>
                <Form.Group>
                  <Form.Label>Comments (optional)</Form.Label>
                  <textarea
                    {...register('comments')}
                    className={`form-control ${errors.comments ? 'is-invalid' : ''}`}
                    rows={3}
                  />
                  <div className="invalid-feedback">{errors.comments?.message}</div>
                </Form.Group>
                <Form.Group>
                  <Form.Label>Feature Type</Form.Label>
                  <select {...register('type')} className={`form-select ${errors.type ? 'is-invalid' : ''}`}>
                    <option value="ELEVATOR">Elevator</option>
                    <option value="RAMP">Ramp</option>
                    <option value="WHEELCHAIR_LIFT">Wheelchair Lift</option>
                    <option value="PARKING">Parking</option>
                  </select>
                  <div className="invalid-feedback">{errors.type?.message}</div>
                </Form.Group>
                <Form.Group>
                  <Form.Label className='d-block mb-0'>Location</Form.Label>
                  <Form.Text>Drag the marker to correct location</Form.Text>
                  <div className="rma-auth-map mt-2">
                    <LocationPicker
                    value={{ lat, lng }}
                    onChange={({ lat: newLat, lng: newLng }) => {
                        setValue("latitude", newLat);
                        setValue("longitude", newLng);
                    }}
                    />
                  </div>
                </Form.Group>

                <Form.Group className="form-group">
                  <Row className="pt-3">
                    <Col>
                      <Button type="submit" variant="primary" className="auth-button">
                        Submit
                      </Button>
                    </Col>
                    <Col>
                      <Button type="button" onClick={() => router.push('/listFeature')} className="auth-button">
                        Cancel
                      </Button>
                    </Col>
                  </Row>
                </Form.Group>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SuggestFeatureForm;