'use client';

import { Button, Card, Col, Form, Row, Modal, ListGroup, Image } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import swal from 'sweetalert';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { addReview, addReviewPhoto } from '@/lib/dbActions';
import { createReviewSchema } from '@/lib/validationSchemas';
import { uploadImage } from '@/actions/uploadImage';
import { MapFeature } from '@/lib/types';
import AspectInfoTrigger from '@/components/AspectInfoTrigger';

type AddReviewFormProps = {
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
  onCancel: () => void;
};

type ReviewFormData = {
  featureId: number;
  scores: Record<string, number | null>;
  text: string;
};


const AddReviewForm = ({ feature, aspects, onCancel } : AddReviewFormProps) => {
  const router = useRouter();
  const [ submitting, setSubmitting ] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const reviewSchema = useMemo(
    () => createReviewSchema(aspects.map((aspect) => aspect.aspectKey)),
    [aspects],
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: yupResolver(reviewSchema),
    defaultValues: {
      featureId: feature.id,
      scores: Object.fromEntries(aspects.map((a) => [a.aspectKey, null])),
      text: '',
    },
  });

  const scores = useWatch({ control, name: 'scores' });
  const hasRatings = aspects.some((aspect) => scores?.[aspect.aspectKey] != null);
  
  const onSubmit = async ( data: ReviewFormData ) => {
    try {
      setSubmitting(true);

      const review = await addReview({
        featureId: feature.id,
        scores: data.scores,
        text: data.text,
      });

      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const formData = new FormData();
          formData.append('image', file);
          formData.append('reviewId', String(review.id));
          formData.append('featureId', String(feature.id));

          const result = await uploadImage(formData);
          if ('error' in result) {
            throw new Error(result.error);
          }

          return result.url;
        })
      );

      await addReviewPhoto({
        source: uploadedImages,
        reviewId: review.id,
        featureId: feature.id,
      });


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
      <Card className="rma-auth-card">
        <div className="rma-auth-header">
          <h1>Add a Review</h1>
          <h2 className="mt-3 mb-1 fs-5 fw-semibold">{feature.name}</h2>
          <p className="rma-auth-muted mb-0">{feature.building}</p>
        </div>
        <Card.Body>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="mb-0">Accessibility Ratings</h5>
              {hasRatings && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 rma-auth-muted"
                  onClick={() =>
                    setValue(
                      'scores',
                      Object.fromEntries(aspects.map((aspect) => [aspect.aspectKey, null])),
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                >
                  Clear ratings
                </Button>
              )}
            </div>
            <p className="rma-auth-muted">
              Rate every aspect and/or write a review. Ratings are optional when you provide written feedback.
            </p>
            <input
              type="hidden"
              {...register('featureId', { valueAsNumber: true })}
            />

            {aspects.map((aspect) => {
              const score = scores?.[aspect.aspectKey] ?? null;

              return (
                <Form.Group className="mb-3" key={aspect.aspectKey}>
                  <Form.Label className="d-flex align-items-center">
                    <span className="d-inline-flex align-items-center">
                      {aspect.label} ({aspect.weight}%)
                      <AspectInfoTrigger aspectKey={aspect.aspectKey} />
                    </span>
                    <strong className="ms-auto">{score ?? 'Not rated'}</strong>
                  </Form.Label>

                  <Form.Range
                    min={1}
                    max={10}
                    step={1}
                    value={score ?? 5}
                    className={score === null ? 'rma-score-unrated' : ''}
                    aria-label={`Rate ${aspect.label}`}
                    aria-valuetext={score === null ? 'Not rated; slider positioned at 5' : `Rated ${score} out of 10`}
                    onPointerDown={(event) => {
                      if (score === null) {
                        setValue(
                          `scores.${aspect.aspectKey}`,
                          Number(event.currentTarget.value),
                          { shouldDirty: true, shouldValidate: true },
                        );
                      }
                    }}
                    onChange={(event) => {
                      setValue(
                        `scores.${aspect.aspectKey}`,
                        Number(event.currentTarget.value),
                        { shouldDirty: true, shouldValidate: true },
                      );
                    }}
                  />
                  <div className="d-flex justify-content-between small text-muted">
                    <span>1</span>
                    <span>10</span>
                  </div>

                  {errors.scores?.[aspect.aspectKey] && (
                    <div className="text-danger small">
                      {errors.scores[aspect.aspectKey]?.message}
                    </div>
                  )}
                </Form.Group>
              );
            })}
          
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
                className='btn btn-primary auth-button'
              >
                Add Photos
              </Form.Label>
              <input
                id="fileButton"
                type="file"
                accept='image/*'
                multiple
                hidden
                onChange={(e) => {
                  const selected = Array.from(e.target.files ?? []);
                  setFiles((prev) => [...prev, ...selected]);
                  e.target.value = '';
                }}
              />
              <ListGroup className="mt-2">
                {files.map((file, i) => (
                  <ListGroup.Item
                    key={`${file.name}-${i}`}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Image src={URL.createObjectURL(file)} alt="" width={40} height={40} style={{ objectFit: 'cover' }} />
                      {file.name}
                    </span>
                    <Button
                      type="button"
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      Remove
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Form.Group>
            <Form.Group className="form-group">
              <Row className="pt-3">
                <Col>
                  <Button type="submit" variant="primary" className="auth-button" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </Col>
                <Col>
                  <Button
                    onClick={onCancel}
                    type="button"
                    variant='secondary'
                    className="auth-button"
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
