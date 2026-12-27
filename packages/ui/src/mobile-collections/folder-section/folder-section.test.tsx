// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../../test/render-with-i18n.js";
import { FolderSection } from "./folder-section.js";
import type { FolderSectionProps } from "./types.js";

const props = (overrides: Partial<FolderSectionProps> = {}): FolderSectionProps => ({
  heading: "Personal",
  rows: [<span key="row-1" data-testid="folder-row-1" />],
  testId: "folders-section-personal",
  ...overrides,
});

describe("FolderSection", () => {
  it("renders the heading action next to the heading", () => {
    renderWithI18n(
      <FolderSection {...props({ headingAction: <button data-testid="heading-action" /> })} />,
    );

    expect(screen.getByTestId("folders-section-personal")).toContainElement(
      screen.getByTestId("heading-action"),
    );
    expect(screen.getByTestId("folder-row-1")).toBeInTheDocument();
  });

  it("renders the heading without an action when none is given", () => {
    renderWithI18n(<FolderSection {...props()} />);

    expect(screen.getByTestId("folders-section-personal")).toHaveTextContent("Personal");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
