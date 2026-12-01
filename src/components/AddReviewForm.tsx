'use client';

import { useSession } from 'next-auth/react'; // v5 compatible
import { Button, Card, Col, Form, Row, Modal} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import swal from 'sweetalert';
import { redirect, useRouter } from 'next/navigation';
import { useState } from 'react';
import { addReview, addImage } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { AddReviewSchema, AddImageSchema } from '@/lib/validationSchemas';
import { uploadImage } from '@/actions/uploadImage';
import { MapFeature } from '@/lib/types';



type AddReviewFormProps = {
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
  onCancel: () => void;
};

const CombinedSchema = AddReviewSchema.concat(
  AddImageSchema.omit(['reviewId']),
);

type ReviewFormData = {
  featureId: number;
  scores: Record<string, number>;
  text: string;
  source?: FileList;
};


const AddReviewForm = ({ feature, aspects, onCancel } : AddReviewFormProps) => {
  const router = useRouter();
  const { status } = useSession();
  const [ submitting, setSubmitting ] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: yupResolver(CombinedSchema),
    defaultValues: {
      featureId: feature.id,
      scores: {},
      text: '',
    },
  });

  if (status === 'loading') {
    return <LoadingSpinner />;
  }
  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }
  
  const onSubmit = async (data: { featureId: number; scores: Record<string, number>; text: string; source?: FileList;}) => {
    try {
      setSubmitting(true);

      const review = await addReview({
        featureId: feature.id,
        scores: data.scores,
        text: data.text,
      });

      const files = Array.from(data.source ?? []);
      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const formData = new FormData();
          formData.append('image', file);

          const result = await uploadImage(formData);
          if ('error' in result) {
            throw new Error(result.error);
          }

          return result.url;
        })
      );

      await Promise.all(
        uploadedImages.map((url) => 
          addImage({
            source: url,
            reviewId: review.id,
            featureId: feature.id,
          }),
        ),
      );

      swal('Success', 'Your item has been added', 'success', {
        timer: 1000,
        buttons: [false],
      });

      onCancel();
      router.refresh();
    } catch (error) {
      console.error('Error submitting review:', error);

      swal(
        'Error',
        error instanceof Error ? error.message : 'Unable to submit your review.',
        'error',
      ).then(() => {
        onCancel();
      });

    } finally {
      setSubmitting(false);
    }
  };  

  return (
    <Modal.Body className='p-0'>
      <Card>
        <Card.Body>
          <Card.Title className="text-center">
            {feature.name}
          </Card.Title>
          <Card.Subtitle className="text-center text-muted mb-3">
            {feature.building}
          </Card.Subtitle>

          <Form onSubmit={handleSubmit(onSubmit)}>
            <h5>Accessibility Ratings</h5>
            <input
              type="hidden"
              {...register('featureId', { valueAsNumber: true })}
            />

            {aspects.map((aspect) => (
              <Form.Group className="mb-3" key={aspect.aspectKey}>
                <Form.Label>
                  {aspect.label} ({aspect.weight}%)
                </Form.Label>

                <Form.Select
                  {...register(`scores.${aspect.aspectKey}`, {
                    valueAsNumber: true,
                  })}
                  isInvalid={!!errors.scores?.[aspect.aspectKey]}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select a rating (1–10)
                  </option>

                  {Array.from({ length: 10 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {index + 1}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            ))}
          
            <h5 className="mt-4">Written Review</h5>


            <Form.Group className='mb-3'>
              <textarea
                {...register('text')}
                className={`form-control ${errors.text ? 'is-invalid' : ''}`}
                placeholder='Please share your experience'
                rows={4}
              />
              <div className="invalid-feedback">{errors.text?.message}</div>
            </Form.Group>

            <h5>Photos</h5>

            <Form.Group>
              <Form.Label 
                htmlFor='fileButton'
                className='btn btn-primary'
              >
                Add Photos
              </Form.Label>
              <input
                id="fileButton"
                type="file"
                accept='image/*'
                multiple
                hidden
                {...register('source')}
              />
            </Form.Group>
            <Form.Group className="form-group">
              <Row className="pt-3">
                <Col>
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </Col>
                <Col>
                  <Button
                    onClick={onCancel}
                    type="button"
                    variant='secondary'
                    disabled={submitting}
                  >
                    Cancel
                  </Button >
                </Col>
              </Row>
            </Form.Group>
          </Form>
        </Card.Body>
      </Card>
    </Modal.Body>
  );
};

export default AddReviewForm;
