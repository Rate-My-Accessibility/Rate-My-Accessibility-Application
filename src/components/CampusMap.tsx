'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState, useSyncExternalStore } from 'react';
import MapSidebar from '@/components/MapSidebar';
import type { MapFeature, MapReview } from '@/lib/types';
import type { FeatureType } from '@prisma/client';

const MapItem = dynamic(() => import('@/components/MapItem'), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

type CampusMapProps = {
  features: MapFeature[];
  reviews: MapReview[];
  aspects: {
    aspectKey: string;
    label: string;
    weight: number;
    type: FeatureType;
  }[];
};

type Category = MapFeature['type'];

const desktopQuery = '(min-width: 768px)';

const subscribeToDesktop = (onChange: () => void) => {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const getDesktopSnapshot = () => window.matchMedia(desktopQuery).matches;
const getServerDesktopSnapshot = () => false;

/* Convert ACCESSIBLE_PARKING to Accessible Parking */
const formatType = (type: string) =>
  type
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getBuilding = (feature: MapFeature): string =>
  'building' in feature && typeof feature.building === 'string'
    ? feature.building.trim()
    : '';

const CampusMap = ({
  features,
  reviews,
  aspects,
}: CampusMapProps) => {
  const [selected, setSelected] = useState<MapFeature | null>(null);
  const isDesktop = useSyncExternalStore(
    subscribeToDesktop,
    getDesktopSnapshot,
    getServerDesktopSnapshot,
  );
  const [sidebarPreference, setSidebarOpen] = useState<boolean | null>(null);
  const sidebarOpen = sidebarPreference ?? isDesktop;
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [building, setBuilding] = useState('');
  const [hiddenTypes, setHiddenTypes] = useState<Set<Category>>(
    new Set()
  );

  /* Generate categories and counts from database features */
  const categories = useMemo(() => {
    const counts = new Map<Category, number>();

    features.forEach((feature) => {
      counts.set(
        feature.type,
        (counts.get(feature.type) ?? 0) + 1
      );
    });

    return Array.from(counts.entries()).sort(([a], [b]) =>
      String(a).localeCompare(String(b))
    );
  }, [features]);

  /* Generate available building options */
  const buildings = useMemo(() => {
    return Array.from(
      new Set(features.map(getBuilding).filter(Boolean))
    ).sort();
  }, [features]);

  /* Apply all active filters */
  const filteredFeatures = useMemo(() => {
    const query = search.trim().toLowerCase();

    return features.filter((feature) => {
      const featureBuilding = getBuilding(feature);

      const searchableText = [
        feature.name,
        featureBuilding,
        formatType(feature.type),
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesType = !hiddenTypes.has(feature.type);

      const matchesBuilding =
        building === '' || featureBuilding === building;

      return matchesSearch && matchesType && matchesBuilding;
    });
  }, [features, search, hiddenTypes, building]);

  /* Toggle an individual category */
  const toggleType = (type: Category) => {
    setHiddenTypes((previous) => {
      const next = new Set(previous);

      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }

      return next;
    });
  };

  const hideAll = () => {
    setHiddenTypes(
      new Set(categories.map(([type]) => type))
    );
  };

  const resetFilters = () => {
    setSearch('');
    setBuilding('');
    setHiddenTypes(new Set());
  };

  /* Reset a selection once it is no longer visible. This guarded render-time
     adjustment makes React retry before committing stale feature details. */
  if (
    selected &&
    !filteredFeatures.some((feature) => feature.id === selected.id)
  ) {
    setSelected(null);
    setDetailsOpen(false);
  }

  const select = (feature: MapFeature | null) => {
    setSelected(feature);

    if (feature) {
      setSidebarOpen(true);
      setDetailsOpen(true);
    }
  };

  return (
    <div className="campus-map-shell">

      {/* MAP */}
      <div className="campus-map-stage">

        {/* COLLAPSE / EXPAND SIDEBAR */}
        <button
          type="button"
          className={`map-sidebar-toggle ${sidebarOpen ? 'panel-open' : ''}`}
          aria-expanded={sidebarOpen}
          aria-controls="campus-map-sidebar"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? 'Hide sidebar' : selected ? 'Show sidebar' : 'Show sidebar'}
          <span>{filteredFeatures.length}</span>
        </button>

        <MapItem
          features={filteredFeatures}
          selectedFeatureId={selected?.id ?? null}
          onSelect={select}
        />

        <aside
          id="campus-map-sidebar"
          className={`campus-map-sidebar ${sidebarOpen ? 'open' : ''}`}
          aria-label="Map filters and feature details"
          aria-hidden={!sidebarOpen}
        >
          <div className="map-filter-header">
            <h2>Campus Map</h2>
            <p>Explore accessibility features across campus.</p>
          </div>

          <div className="map-filter-content">
            <p className="map-filter-empty" role="status" aria-live="polite">
              {filteredFeatures.length === 0
                ? 'No features match your filters'
                : `${filteredFeatures.length} of ${features.length} ${
                    filteredFeatures.length === 1 ? 'feature matches your filters' : 'features match your filters'
                  }`}
            </p>

            {/* SHOW / HIDE ALL */}
            <div className="map-filter-actions">
              <button
                type="button"
                onClick={resetFilters}
              >
                Reset filters
              </button>

              <button
                type="button"
                onClick={hideAll}
              >
                Hide all features
              </button>
            </div>

            {/* SEARCH */}
            <div className='map-filter-section'>
              <label
                htmlFor="map-search"
                className="map-filter-label"
              >
                Search campus
              </label>

              <input
                id="map-search"
                type="search"
                className="map-filter-input"
                placeholder="Search features or buildings..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {/* MARKER FILTERS */}
            <fieldset className="map-filter-section">
              <legend className="map-filter-label">
                Filter by feature
              </legend>

              <div className="map-filter-categories">
                {categories.map(([type, count]) => (
                  <label
                    key={type}
                    className={`map-filter-category ${
                      !hiddenTypes.has(type) ? 'active' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!hiddenTypes.has(type)}
                      onChange={() => toggleType(type)}
                    />

                    <span className="map-filter-category-name">
                      {formatType(type)}
                    </span>

                    <span className="map-filter-category-count">
                      {count}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* BUILDING FILTER */}
            {buildings.length > 0 && (
              <div className="map-filter-section">
                <label
                  htmlFor="map-building"
                  className="map-filter-label"
                >
                  Filter by building
                </label>

                <select
                  id="map-building"
                  className="map-filter-input"
                  value={building}
                  onChange={(event) =>
                    setBuilding(event.target.value)
                  }
                >
                  <option value="">All buildings</option>

                  {buildings.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {selected && (
            <MapSidebar
              key={selected.id}
              feature={
                features.find((feature) =>
                  feature.id === selected.id
                ) ?? selected
              }
              reviews={reviews}
              aspects={aspects}
              open={detailsOpen}
              onBackToFilters={() => {
                setSelected(null);
                setDetailsOpen(false);
              }}
            />
          )}
        </aside>

      </div>
    </div>
  );
};

export default CampusMap;