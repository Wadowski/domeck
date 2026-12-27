// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { LinkedItemsSkeleton } from "./linked-items-skeleton.js";

describe("LinkedItemsSkeleton", () => {
  it.each([1, 2])("draws %i placeholder rows", (rows) => {
    renderWithI18n(<LinkedItemsSkeleton rows={rows} testId="things-skeleton" />);

    const skeleton = screen.getByTestId("things-skeleton");
    expect(skeleton.querySelectorAll(".og-linked-item-line")).toHaveLength(rows);
    expect(skeleton).toHaveAttribute("aria-busy", "true");
  });
});
