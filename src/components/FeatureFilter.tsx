"use client";

import { useState, Fragment, type ReactNode } from "react";
import { Button, Dropdown } from "react-bootstrap";
import { Funnel, XCircle } from "react-bootstrap-icons";

type FeatureFilterProps = {
  mode?: "features" | "reviews";
  features: {
    id: number | string;
    building: string;
    type: string;
    card: ReactNode;
  }[];
};

const FeatureFilter = ({
  features,
  mode = "features",
}: FeatureFilterProps) => {
  const [selectedBuilding, setSelectedBuilding] = useState("");
  const [selectedType, setSelectedType] = useState("");

  const isReviewMode = mode === "reviews";

  // Get unique buildings
  const buildings = Array.from(
    new Set(features.map(feature => feature.building)),
  ).sort();

  // Get unique accessibility feature types
  const types = Array.from(
    new Set(features.map(feature => feature.type)),
  ).sort();

  // Filter by building and accessibility type
  const filteredFeatures = features.filter(feature => (
    (!selectedBuilding || feature.building === selectedBuilding)
    &&
    (!selectedType || feature.type === selectedType)
  ));

  // Reset filters
  const clearFilters = () => {
    setSelectedBuilding("");
    setSelectedType("");
  };

  return (
    <>
      <div className="review-filter-bar">

        <div className="d-flex align-items-center gap-2">
          <Funnel size={20} />
          <strong>
            {isReviewMode ? "Filter Reviews" : "Filter Features"}
          </strong>
        </div>

        {/* Building Filter */}
        <Dropdown>
          <Dropdown.Toggle
            id="building-filter"
            className="review-filter-button"
            aria-label={`Filter by building: ${selectedBuilding || "All Buildings"}`}
          >
            {selectedBuilding || "All Buildings"}
          </Dropdown.Toggle>

          <Dropdown.Menu>
            <Dropdown.Item
              active={!selectedBuilding}
              onClick={() => setSelectedBuilding("")}
            >
              All Buildings
            </Dropdown.Item>

            <Dropdown.Divider />

            {buildings.map(building => (
              <Dropdown.Item
                key={building}
                active={selectedBuilding === building}
                onClick={() => setSelectedBuilding(building)}
              >
                {building}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>

        {/* Accessibility Feature Filter */}
        <Dropdown>
          <Dropdown.Toggle
            id="feature-type-filter"
            className="review-filter-button"
            aria-label={`Filter by feature: ${selectedType.replaceAll("_", " ") || "All Accessibility Features"}`}
          >
            {selectedType.replaceAll("_", " ")
              || "All Accessibility Features"}
          </Dropdown.Toggle>

          <Dropdown.Menu>
            <Dropdown.Item
              active={!selectedType}
              onClick={() => setSelectedType("")}
            >
              All Accessibility Features
            </Dropdown.Item>

            <Dropdown.Divider />

            {types.map(type => (
              <Dropdown.Item
                key={type}
                active={selectedType === type}
                onClick={() => setSelectedType(type)}
              >
                {type.replaceAll("_", " ")}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>

        {/* Clear Filters */}
        <Button
          className="clear-filter-button"
          onClick={clearFilters}
          disabled={!selectedBuilding && !selectedType}
        >
          <XCircle className="me-2" />
          Clear Filters
        </Button>

      </div>

      {/* Display number of matching results */}
      <p className="text-secondary mb-4" aria-live="polite">
        Showing {filteredFeatures.length} of {features.length}{" "}
        {mode}
      </p>

      {/* Display filtered cards */}
      <div className="rma-card-grid">
        {filteredFeatures.map(feature => (
          <Fragment key={feature.id}>
            {feature.card}
          </Fragment>
        ))}
      </div>

      {/* No matching results */}
      {filteredFeatures.length === 0 && (
        <div className="text-center py-5">
          <h4>
            {isReviewMode
              ? "No reviews found"
              : "No accessibility features found"}
          </h4>

          <p className="text-secondary">
            {features.length === 0
              ? isReviewMode
                ? "You have not submitted any reviews yet."
                : "There are no accessibility features available."
              : "Try selecting a different building or accessibility feature."}
          </p>

          {features.length > 0 && (
            <Button
              className="review-filter-button"
              onClick={clearFilters}
            >
              Clear Filters
            </Button>
          )}
        </div>
      )}
    </>
  );
};

export default FeatureFilter;