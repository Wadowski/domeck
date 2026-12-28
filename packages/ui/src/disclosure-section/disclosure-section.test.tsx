// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DisclosureSection } from "./disclosure-section.js";

const renderSection = (expanded: boolean, onToggle = vi.fn()) =>
  render(
    <DisclosureSection title="Personal" expanded={expanded} onToggle={onToggle} testId="section">
      <p>Studio</p>
    </DisclosureSection>,
  );

describe("DisclosureSection", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows its content under a header that says it is expanded", () => {
    renderSection(true);

    expect(screen.getByRole("button", { name: "Personal" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByText("Studio")).toBeInTheDocument();
    expect(screen.getByTestId("section-toggle")).toHaveAttribute("aria-controls");
  });

  it("leaves its content out while collapsed", () => {
    renderSection(false);

    expect(screen.getByRole("button", { name: "Personal" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByText("Studio")).not.toBeInTheDocument();
    expect(screen.getByTestId("section-toggle")).not.toHaveAttribute("aria-controls");
  });

  it("asks to be toggled when the header is pressed", () => {
    const onToggle = vi.fn();
    renderSection(true, onToggle);

    fireEvent.click(screen.getByRole("button", { name: "Personal" }));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
