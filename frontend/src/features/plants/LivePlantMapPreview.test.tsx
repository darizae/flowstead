import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PlantSummary } from "../../lib/api/types";
import { LivePlantMapPreview, canPreviewFlorida } from "./LivePlantMapPreview";
const plant = (
  id: string,
  city: string,
  longitude: number,
  latitude: number,
): PlantSummary => ({
  plant_id: id,
  name: city,
  location: { city, longitude, latitude, state_code: "FL" },
  timezone: "America/New_York",
  links: { latest: "", history: "", forecast: "" },
});
describe("live map preview", () => {
  it("includes the Florida panhandle and southern tip with selectable live pins", async () => {
    const plants = [
      plant("p1", "Pensacola", -87.2169, 30.4213),
      plant("p2", "Miami", -80.1918, 25.7617),
    ];
    expect(canPreviewFlorida(plants)).toBe(true);
    const select = vi.fn();
    render(<LivePlantMapPreview plants={plants} onSelect={select} />);
    const pin = screen.getByRole("button", { name: "Open Pensacola" });
    const miami = screen.getByRole("button", { name: "Open Miami" });
    expect(Number.parseFloat(pin.style.left)).toBeLessThan(
      Number.parseFloat(miami.style.left),
    );
    expect(Number.parseFloat(pin.style.top)).toBeLessThan(
      Number.parseFloat(miami.style.top),
    );
    await userEvent.click(pin);
    expect(select).toHaveBeenCalledWith(plants[0]);
    expect(screen.getByText(/Live plant locations/)).toBeInTheDocument();
    expect(canPreviewFlorida([plant("p3", "Outside", -120, 35)])).toBe(false);
  });
});
