// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { PlannerViewHeader } from "./planner-view-header.js";
import type { PlannerViewHeaderProps } from "./types.js";

const renderHeader = (props: Pick<PlannerViewHeaderProps, "wide" | "actions">) =>
  render(
    <MemoryRouter>
      <PlannerViewHeader view="nutrition" date="2026-03-02" {...props} />
    </MemoryRouter>,
  );

describe("PlannerViewHeader", () => {
  afterEach(cleanup);

  it("shows the heading, the switch with the current view pressed and the actions", () => {
    renderHeader({ wide: true, actions: <button type="button">Today</button> });

    expect(screen.getByRole("heading", { name: "Meal planner" })).toBeInTheDocument();
    expect(screen.getByTestId("segmented-option-plan")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("segmented-option-nutrition")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
  });
});
