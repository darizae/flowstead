import type { PlantSummary } from "../../lib/api/types";
import { LIVE_FLORIDA_OUTLINE, LIVE_FLORIDA_VIEW } from "./liveFloridaOutline";

export function canPreviewFlorida(plants: PlantSummary[]): boolean {
  const { west, east, south, north } = LIVE_FLORIDA_VIEW;
  return (
    plants.length > 0 &&
    plants.every(
      ({ location }) =>
        location.state_code === "FL" &&
        location.longitude >= west &&
        location.longitude <= east &&
        location.latitude >= south &&
        location.latitude <= north,
    )
  );
}

/** A local, selectable geographic preview of the same API-authorized plants. */
export function LivePlantMapPreview({
  plants,
  onSelect,
}: {
  plants: PlantSummary[];
  onSelect: (plant: PlantSummary) => void;
}) {
  const { west, east, south, north } = LIVE_FLORIDA_VIEW;
  return (
    <div
      className="mock-map live-map-preview"
      role="region"
      aria-label="Geographic preview of visible Plants"
      data-testid="live-geographic-map"
    >
      <svg
        className="mock-map-outline"
        viewBox="0 0 760 355"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={LIVE_FLORIDA_OUTLINE} />
      </svg>
      <span className="mock-map-heading">Florida · Location preview</span>
      <span className="mock-map-gulf" aria-hidden="true">
        Gulf of Mexico
      </span>
      <span className="mock-map-atlantic" aria-hidden="true">
        Atlantic Ocean
      </span>
      {plants.map((plant) => (
        <button
          key={plant.plant_id}
          className="mock-map-pin live-map-pin"
          data-plant-id={plant.plant_id}
          type="button"
          style={{
            left: `${((plant.location.longitude - west) / (east - west)) * 100}%`,
            top: `${((north - plant.location.latitude) / (north - south)) * 100}%`,
          }}
          onClick={() => onSelect(plant)}
          aria-label={`Open ${plant.name}`}
          title={`${plant.name} — ${plant.location.city}, ${plant.location.state_code} · ${plant.timezone}`}
        >
          <span aria-hidden="true" className="mock-map-dot" />
          {plant.location.city}
        </button>
      ))}
      <span className="mock-map-note">
        Live plant locations · U.S. Census coastline
      </span>
    </div>
  );
}
