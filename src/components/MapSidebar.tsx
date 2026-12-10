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
    open: boolean;
    aspects: {
        aspectKey: string;
        label: string;
        weight: number;
        type: FeatureType;
    }[];
    onBackToFilters: () => void;
}

const MapSidebar = ({feature, reviews, open, aspects, onBackToFilters} : MapSideBarProps) => {

    const featureReviews = reviews.filter(
        review => review.featureId === feature.id && review.text?.trim(),
    );

    return (
        <div
            className={`map-feature-view ${open ? 'open' : ''}`}
            aria-hidden={!open}
        >
        <Row className='map-feature-heading p-2 align-items-center'>
            <Col>
                <h3 className="mb-0">{feature.name}</h3>
            </Col>
            <Col xs="auto">
                <Button
                    variant="outline-light"
                    size="sm"
                    className="map-feature-back"
                    onClick={onBackToFilters}
                >
                    Back to filters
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
                        <span className="rma-empty">No ratings yet</span>
                    )}
                    <div className="mt-3">
                        <Link className="map-feature-link" href={`/feature/${feature.id}`}>View full details</Link>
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
                    {featureReviews.length > 0
                        ? featureReviews.map((item) =>
                            <SidebarReview key={item.id} review={item}/>
                        )
                        : <p className="text-secondary text-center p-3 mb-0">No written reviews yet.</p>
                    }
                </ListGroup>

            </Tab>
        </Tabs>
        </div>

    );
}

export default MapSidebar