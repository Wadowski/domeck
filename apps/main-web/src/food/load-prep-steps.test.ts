// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMealComposition, getMealVersion } from "./food-api.js";
import { loadPrepSteps } from "./load-prep-steps.js";

vi.mock("./food-api.js", () => ({ getMealVersion: vi.fn(), getMealComposition: vi.fn() }));

const MEAL_ID = "7f1c2d3e-0000-4000-8000-000000000007";

const step = (instruction: string, prepLabel: string | null = null) => ({
  instruction,
  durationMinutes: null,
  prepLeadTimeMinutes: 60,
  prepLabel,
});

const versionWith = (steps: ReturnType<typeof step>[], parts: { mealId: string }[]) =>
  ({ steps, parts }) as unknown as Awaited<ReturnType<typeof getMealVersion>>;

const compositionWith = (groups: { steps: ReturnType<typeof step>[] }[]) =>
  ({ groups }) as unknown as Awaited<ReturnType<typeof getMealComposition>>;

describe("loadPrepSteps", () => {
  beforeEach(() => {
    vi.mocked(getMealVersion).mockReset();
    vi.mocked(getMealComposition).mockReset();
  });

  it("uses the version's own steps for a meal without parts", async () => {
    vi.mocked(getMealVersion).mockResolvedValue(versionWith([step("Proof", "Proof dough")], []));

    const steps = await loadPrepSteps(MEAL_ID, 2);

    expect(steps).toEqual([step("Proof", "Proof dough")]);
    expect(getMealComposition).not.toHaveBeenCalled();
  });

  it("lists the steps of the parts first, then the own steps, from the composition", async () => {
    vi.mocked(getMealVersion).mockResolvedValue(
      versionWith([step("Serve", "Serve")], [{ mealId: "stock" }]),
    );
    vi.mocked(getMealComposition).mockResolvedValue(
      compositionWith([
        { steps: [step("Simmer stock", "Stock")] },
        { steps: [] },
        { steps: [step("Serve", "Serve")] },
      ]),
    );

    const steps = await loadPrepSteps(MEAL_ID, 2);

    expect(steps.map((item) => item.prepLabel)).toEqual(["Stock", "Serve"]);
    expect(getMealComposition).toHaveBeenCalledWith(MEAL_ID, 2);
  });
});
