'use client';

import Link from 'next/link';
import { Tab, Tabs, Row, Col, Button, Container, ListGroup, Image } from 'react-bootstrap';
import AddReviewButton from '@/components/AddReviewButton';
import SidebarReview from '@/components/SidebarReview';
import ScorePill from '@/components/ScorePill';
import type { MapFeature, MapReview } from '@/lib/types';
import { FeatureType } from '@prisma/client';

type MapSideBarProps = {
    feature: MapFeature;
    reviews: MapReview[];
    aspects: {
        aspectKey: string;
        label: string;
        weight: number;
        type: FeatureType;
    }[];
    onClose: () => void;
}

const MapSidebar = ({feature, reviews, aspects, onClose} : MapSideBarProps) => {

    const featureReviews = reviews.filter(review => (review.featureId === feature.id))

    return (
        <>
        <Row className='p-2'>
            <Col>
                <h3>{feature.name}</h3>
            </Col>
            <Col xs="auto">
                <Button onClick={onClose} className="align-self-end">
                    Close
                </Button>        
            </Col>
    
        </Row>
        

        <Tabs 
          defaultActiveKey="overview"
          fill
        >
            <Tab eventKey="overview" title="Overview">
                <div className="p-2">
                    {feature?.photo && (
                        <Image
                            src={feature.photo.file}
                            alt={feature.photo.altText}
                            fluid
                            rounded
                            className="mb-2"
                        />
                    )}
                    <p className="text-secondary mb-2">
                        <span className="text-capitalize">
                            {feature?.type.replaceAll('_', ' ').toLowerCase()}
                        </span>
                        {' · '}
                        {feature?.building}
                    </p>
                    {feature.accessScore !== null && feature.reviewCount > 0 ? (
                        <ScorePill score={feature.accessScore} count={feature.reviewCount} />
                    ) : (
                        <span className="rma-empty">No reviews yet</span>
                    )}
                    <div className="mt-3">
                        <Link href={`/feature/${feature.id}`}>View full details</Link>
                    </div>
                </div>
            </Tab>

            <Tab eventKey="reviews" title="Reviews">
                <Container className='py-2 d-flex justify-content-center'>
                    <AddReviewButton 
                        feature={feature} 
                        aspects={aspects.filter((aspect) => aspect.type === feature.type
                    )}/>
                </Container>
                <hr className='mt-0'/>
                <ListGroup variant='flush'>
                    {featureReviews.map((item) =>
                        <SidebarReview key={item.id} review={item}/>
                    )}
                </ListGroup>

            </Tab>
        </Tabs>    
        </>

    );
}

export default MapSidebar