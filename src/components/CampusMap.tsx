'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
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
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [building, setBuilding] = useState('');
  const [hiddenTypes, setHiddenTypes] = useState<Set<Category>>(
    new Set()
  );

  /* Open filters by default on desktop */
  useEffect(() => {
    setFiltersOpen(
      window.matchMedia('(min-width: 768px)').matches
    );
  }, []);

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

  const showAll = () => {
    setHiddenTypes(new Set());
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

  /* Close feature details if a feature becomes filtered out */
  useEffect(() => {
    if (
      selected &&
      !filteredFeatures.some((feature) => feature.id === selected.id)
    ) {
      setSelected(null);
    }
  }, [selected, filteredFeatures]);

  const select = (feature: MapFeature | null) => {
    setSelected(feature);

    /* Close filter panel when selecting a marker on mobile */
    if (
      feature &&
      window.matchMedia('(max-width: 767px)').matches
    ) {
      setFiltersOpen(false);
    }
  };

  return (
    <div className="campus-map-shell">

      {/* MAP */}
      <div className="campus-map-stage">

        {/* COLLAPSE / EXPAND FILTER PANEL */}
        <button
          type="button"
          className="map-filter-toggle"
          aria-expanded={filtersOpen}
          aria-controls="campus-map-filters"
          onClick={() => setFiltersOpen((previous) => !previous)}
        >
          {filtersOpen ? 'Hide filters' : 'Show filters'}
          <span>{filteredFeatures.length}</span>
        </button>

        <MapItem
          features={filteredFeatures}
          onSelect={select}
        />

        {/* FILTER SIDEBAR */}
        <aside
          id="campus-map-filters"
          className={`campus-filter-sidebar ${filtersOpen ? 'open' : ''}`}
          aria-label="Map filters"
          aria-hidden={!filtersOpen}
        >
          <div className="map-filter-header">

            <h2>Campus Map</h2>

            <p>
              Explore accessibility features across campus.
            </p>
          </div>

          <div className="map-filter-content">

            {/* SEARCH */}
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

            {/* SHOW / HIDE ALL */}
            <div className="map-filter-actions">
              <button
                type="button"
                onClick={showAll}
              >
                Show all
              </button>

              <button
                type="button"
                onClick={hideAll}
              >
                Hide all
              </button>
            </div>

            {/* MARKER FILTERS */}
            <div className="map-filter-section">
                <label
                  className="map-filter-label"
                >
                  Filter by feature
                </label>

              <p
                className="map-filter-count"
                aria-live="polite"
              >
                {filteredFeatures.length} of {features.length}
                {' '}features visible
              </p>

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
            </div>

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

            {/* NO RESULTS */}
            {filteredFeatures.length === 0 && (
              <p className="map-filter-empty" role="status">
                No accessibility features match your filters.
              </p>
            )}

            {/* RESET */}
            <button
              type="button"
              className="map-filter-reset"
              onClick={resetFilters}
            >
              Reset filters
            </button>

          </div>
        </aside>
        {/* EXISTING FEATURE DETAILS SIDEBAR */}
        {selected && (
          <aside
            className="campus-feature-details"
            aria-label="Accessibility feature details"
          >
            <MapSidebar
              key={selected.id}
              feature={
                features.find((feature) =>
                  feature.id === selected.id
                ) ?? selected
              }
              reviews={reviews}
              aspects={aspects}
              onClose={() => select(null)}
            />
          </aside>
        )}

      </div>
    </div>
  );
};

export default CampusMap;