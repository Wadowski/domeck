// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../api/web-api-client.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import type { ListFolder } from "../../../types.js";
import { ListFolderActionsMenu } from "./list-folder-actions-menu.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webListsClient: {
    renameListFolder: vi.fn(),
    deleteListFolder: vi.fn(),
    createListFolder: vi.fn(),
  },
}));

const folder = {
  id: "folder-1" as ListFolder["id"],
  ownerUserId: "user-1",
  ownerFamilyId: null,
  parentId: null,
  name: "Recipes",
  listCount: 2,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
  deletedAt: null,
} as ListFolder;

const renderMenu = (overrides: { ownerName?: string; canAddSubfolder?: boolean } = {}) =>
  render(
    <ToastProvider placement="bottom-start">
      <ListFolderActionsMenu
        folder={folder}
        familyId={null}
        ownerName={overrides.ownerName ?? "Personal"}
        canAddSubfolder={overrides.canAddSubfolder ?? true}
      />
    </ToastProvider>,
  );

describe("ListFolderActionsMenu", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    vi.mocked(webListsClient.renameListFolder).mockReset();
    vi.mocked(webListsClient.deleteListFolder).mockReset();
    vi.mocked(webListsClient.createListFolder).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("opens the rename dialog with the current name", () => {
    renderMenu();

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-rename"));

    expect(screen.getByTestId("rename-folder-dialog")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Recipes")).toBeInTheDocument();
  });

  it("opens the new subfolder dialog with the parent folder and its owner named", () => {
    renderMenu({ ownerName: "Kowalski" });

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-new-subfolder"));

    expect(screen.getByText("In: Recipes - Kowalski")).toBeInTheDocument();
  });

  it("hides the new subfolder item when the deepest level is reached", () => {
    renderMenu({ canAddSubfolder: false });

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));

    expect(screen.queryByTestId("folder-action-new-subfolder")).toBeNull();
    expect(screen.getByTestId("folder-action-rename")).toBeInTheDocument();
  });

  it("asks before moving the folder to the trash", () => {
    renderMenu();

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-delete"));

    expect(screen.getByText("Move this folder to the trash?")).toBeInTheDocument();
    expect(webListsClient.deleteListFolder).not.toHaveBeenCalled();
  });
});
