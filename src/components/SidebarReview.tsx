'use client';

import { ListGroup } from 'react-bootstrap';
import type { MapReview } from '@/lib/types';

const SidebarReview = ({ review } : { review: MapReview }) => (
    <ListGroup.Item>
        <p className='fw-semibold'>{review.authorName}</p>
        <p className='blockquote-footer'>
            {review.createdAt.toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})}
        </p>
        <p>{review.text}</p>
    </ListGroup.Item>
);

export default SidebarReview
