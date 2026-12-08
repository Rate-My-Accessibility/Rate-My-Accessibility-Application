import { loggedInProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import CampusMap from '@/components/CampusMap';
import { prisma } from '@/lib/prisma';
import type { MapFeature, MapReview } from '@/lib/types';

const MapPage = async () => {
    // Protect the page, only logged in users can access it.
    const session = await auth();
    loggedInProtectedPage(
        session as {
        user: { email: string; id: string; name: string };
        } | null,
        '/map'
    );

    const rows = await prisma.feature.findMany({
        orderBy: { name: 'asc' },
        select: {
            id: true,
            name: true,
            type: true,
            building: true,
            latitude: true,
            longitude: true,
            accessScore: true,
            featuredPhotos: { where: { priority: 1 }, select: { file: true, altText: true } },
            _count: { select: { reviews: true } },
        },
    });

    const features: MapFeature[] = rows.map(({ featuredPhotos, _count, ...f }) => ({
        ...f,
        photo: featuredPhotos[0] ?? null,
        reviewCount: _count.reviews,
    }));

    const reviewRows = await prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            featureId: true,
            scores: true,
            text: true,
            photos: true,
            createdAt: true,
            user: { select: { email: true } },
        },
    });

    const reviews: MapReview[] = reviewRows.map(({ user, ...r }) => ({
        ...r,
        author: user.email,
    }));
    
    const aspects = await prisma.featureAspect.findMany({
        select: {
            aspectKey: true,
            label: true,
            weight: true,
            type: true,
        },
    });

    return (
        <div style={{ height: 'calc(80vh)' }}>
            <CampusMap features={features} reviews={reviews} aspects={aspects}/>  
        </div>
    );
}

export default MapPage;
