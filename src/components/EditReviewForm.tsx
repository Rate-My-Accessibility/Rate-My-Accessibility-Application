'use client';

import { useSession } from 'next-auth/react'; // v5 compatible
import { Button, Card, Col, Form, Row, Modal, ListGroup, Image } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import swal from 'sweetalert';
import { redirect, useRouter } from 'next/navigation';
import { useState } from 'react';
import { editReview, editReviewPhoto } from '@/lib/dbActions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { EditReviewSchema } from '@/lib/validationSchemas';
import { uploadImage } from '@/actions/uploadImage';
import AspectInfoTrigger from '@/components/AspectInfoTrigger';
import { Review } from '@prisma/client';
import { MapFeature } from '@/lib/types';

type EditReviewFormProps = {
  review: Review;
  feature: MapFeature;
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
  }[];
  onCancel: () => void;
};

type EditReviewFormData = {
  featureId: number;
  scores: Record<string, number>;
  text: string;
};

const getDisplayName = (url: string) => {
  const raw = decodeURIComponent(url.split('/').pop() ?? '');
  const match = raw.match(/^[0-9a-f-]{36}-(.+)$/i);
  return match ? match[1] : raw;
};

const EditReviewForm = ({ review, feature, aspects, onCancel } : EditReviewFormProps) => {
  const router = useRouter();
  const { status } = useSession();
  const [ submitting, setSubmitting ] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [existingFiles, setExistingFiles] = useState<string[]>(review.photos);


  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EditReviewFormData>({
    resolver: yupResolver(EditReviewSchema),
    defaultValues: {
      featureId: feature.id,
      scores: review.scores as Record<string, number>,
      text: review.text ?? '',
    },
  });

  const scores = useWatch({ control, name: 'scores' });

  if (status === 'loading') {
    return <LoadingSpinner />;
  }
  if (status === 'unauthenticated') {
    redirect('/auth/signin');
  }
  
  const onSubmit = async ( data: EditReviewFormData ) => {
    try {
      setSubmitting(true);

      await editReview({
        id: review.id,
        featureId: data.featureId,
        scores: data.scores,
        text: data.text,
      });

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

      await editReviewPhoto({
        source: [...existingFiles, ...uploadedImages],
        reviewId: review.id,
        featureId: data.featureId,
      });


      swal('Success', 'Your review has been updated', 'success', {
        timer: 1000,
        buttons: [false],
      });

      onCancel();
      router.refresh();
    } catch (error) {
      console.error('Error submitting review:', error);

      swal(
        'Error',
        error instanceof Error ? error.message : 'Unable to edit your review.',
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

                <Form.Label className="d-flex">
                  <span>{aspect.label} ({aspect.weight}%)</span>
                  <AspectInfoTrigger key={aspect.aspectKey} aspectKey={aspect.aspectKey} />
                  <strong>{scores?.[aspect.aspectKey]}</strong>
                </Form.Label>

                <Form.Range
                  min={1}
                  max={10}
                  step={1}
                  {...register(`scores.${aspect.aspectKey}`, {
                    valueAsNumber: true,
                  })}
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
                onChange={(e) => {
                  const selected = Array.from(e.target.files ?? []);
                  setFiles((prev) => [...prev, ...selected]);
                  e.target.value = '';
                }}
              />
              <ListGroup className="mt-2">
                {existingFiles.map((url) => (
                  <ListGroup.Item
                    key={url}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <span className="d-flex align-items-center gap-2">
                      <Image src={url} alt="" width={40} height={40} style={{ objectFit: 'cover' }} />
                      {getDisplayName(url)}
                    </span>
                    <Button
                      type="button"
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setExistingFiles((prev) => prev.filter((u) => u !== url))}
                    >
                      Remove
                    </Button>
                  </ListGroup.Item>
                ))} 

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
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save Changes'}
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

export default EditReviewForm;
