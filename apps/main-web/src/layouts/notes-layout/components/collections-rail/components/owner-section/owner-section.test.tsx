// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NoteSelection, OwnerCollections } from "../../../../../../notes/types.js";
import { ToastProvider } from "../../../../../../toasts/toast-provider.js";
import { OwnerSection } from "./owner-section.js";
import type { OwnerSectionProps } from "./types.js";

vi.mock("../../../../../../api/web-api-client.js", () => ({
  webNotesClient: { renameNoteFolder: vi.fn(), trashNoteFolder: vi.fn() },
}));

const folder = { id: "folder-1", name: "Recipes", parentId: null, noteCount: 2 } as never;

const READY: OwnerCollections = {
  status: "ready",
  folders: [folder],
  counts: { all: 2, pinned: 0, archived: 0, todo: 0 },
  trashCount: 0,
};

const SELECTION: NoteSelection = { owner: "family-1", folder: "all", noteId: null, tags: [] };

const renderSection = (overrides: Partial<OwnerSectionProps> = {}) =>
  render(
    <MemoryRouter>
      <ToastProvider placement="bottom-start">
        <OwnerSection
          owner="family-1"
          heading="Kowalski"
          icon="family_restroom"
          collections={READY}
          selection={SELECTION}
          treeLabel="Kowalski folders"
          ownerName="Kowalski"
          onSelectFolder={vi.fn()}
          onRetry={vi.fn()}
          testId="rail-family-family-1"
          {...overrides}
        />
      </ToastProvider>
    </MemoryRouter>,
  );

describe("OwnerSection", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(() => {
    cleanup();
  });

  it("labels the folder tree with treeLabel", () => {
    renderSection();

    expect(screen.getByRole("tree", { name: "Kowalski folders" })).toBeInTheDocument();
  });

  it("names the owner in the folder's dialog from ownerName, independently of treeLabel", () => {
    renderSection({ treeLabel: "Folders of the family", ownerName: "Kowalski family" });

    const tree = screen.getByRole("tree", { name: "Folders of the family" });
    fireEvent.click(within(tree).getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-new-subfolder"));

    expect(screen.getByText("In: Recipes - Kowalski family")).toBeInTheDocument();
  });
});
