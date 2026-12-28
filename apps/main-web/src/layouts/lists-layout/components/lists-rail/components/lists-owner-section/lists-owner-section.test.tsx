// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ListFolder } from "../../../../../../lists/types.js";
import { ListsOwnerSection } from "./lists-owner-section.js";
import type { ListsOwnerSectionProps } from "./types.js";

const folder = (overrides: Partial<ListFolder>): ListFolder =>
  ({
    id: "folder-1" as ListFolder["id"],
    ownerUserId: null,
    ownerFamilyId: "family-1",
    parentId: null,
    name: "Groceries",
    listCount: 2,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    deletedAt: null,
    ...overrides,
  }) as ListFolder;

const props = (overrides: Partial<ListsOwnerSectionProps> = {}): ListsOwnerSectionProps => ({
  sectionKey: "family-1",
  view: "family-family-1",
  familyId: "family-1",
  ownerName: "Kowalski",
  heading: "Kowalski",
  icon: "family_restroom",
  allCount: 3,
  allTestId: "rail-family-family-1",
  folders: [],
  status: "ready",
  selectedView: "family-family-1",
  onNewFolder: vi.fn(),
  onRetry: vi.fn(),
  ...overrides,
});

const renderSection = (overrides: Partial<ListsOwnerSectionProps> = {}) =>
  render(
    <MemoryRouter>
      <ListsOwnerSection {...props(overrides)} />
    </MemoryRouter>,
  );

describe("ListsOwnerSection", () => {
  afterEach(() => {
    cleanup();
  });

  it("keeps the New folder button and the empty state when the section has no folders", () => {
    const onNewFolder = vi.fn();
    renderSection({ onNewFolder });

    expect(screen.getByTestId("lists-section-family-1-empty")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("rail-new-folder-in-family-1"));

    expect(onNewFolder).toHaveBeenCalledWith({
      familyId: "family-1",
      ownerName: "Kowalski",
      parent: null,
    });
  });

  it("links the all-lists row of the section to its view with its count", () => {
    renderSection();

    expect(screen.getByTestId("rail-family-family-1")).toHaveAttribute(
      "href",
      "/lists/family-family-1",
    );
    expect(screen.getByTestId("rail-family-family-1")).toHaveTextContent("3");
  });

  it("shows the folders of the section as a tree with their list counts", () => {
    renderSection({
      folders: [folder({ id: "folder-1" as ListFolder["id"], name: "Groceries", listCount: 2 })],
    });

    expect(screen.getByTestId("rail-folder-folder-1")).toHaveTextContent("Groceries");
    expect(screen.queryByTestId("lists-section-family-1-empty")).toBeNull();
  });

  it("shows the folder actions menu for each folder", () => {
    renderSection({ folders: [folder({ id: "folder-1" as ListFolder["id"] })] });

    expect(screen.getByTestId("folder-actions-folder-1")).toBeInTheDocument();
  });

  it("shows the error state with a retry when the folders fail to load", () => {
    const onRetry = vi.fn();
    renderSection({ status: "failed", onRetry });

    fireEvent.click(screen.getByTestId("rail-retry"));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
