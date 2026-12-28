// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../api/web-api-client.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { ListMoveDialog } from "./list-move-dialog.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webListsClient: { moveListToFolder: vi.fn() },
}));

const FOLDERS = [
  { id: "root", name: "Groceries", parentId: null, ownerFamilyId: null, listCount: 2 },
  { id: "other", name: "Errands", parentId: null, ownerFamilyId: null, listCount: 0 },
  { id: "family-root", name: "Chores", parentId: null, ownerFamilyId: "fam-1", listCount: 1 },
];

const contextValue = {
  folders: { status: "ready", folders: FOLDERS, refresh: vi.fn() },
} as unknown as ListsOutletContext;

const rowOf = (name: string): HTMLElement =>
  screen.getByRole("treeitem", { name: new RegExp(name) }).firstElementChild as HTMLElement;

const renderDialog = (
  overrides: { folderId?: string | null; ownerFamilyId?: string | null } = {},
) => {
  const onClose = vi.fn();
  render(
    <ToastProvider placement="bottom-start">
      <MemoryRouter initialEntries={["/lists"]}>
        <Routes>
          <Route path="/lists" element={<Outlet context={contextValue} />}>
            <Route
              index
              element={
                <ListMoveDialog
                  listId="list-1"
                  title="Milk"
                  ownerFamilyId={overrides.ownerFamilyId ?? null}
                  familyName={null}
                  folderId={overrides.folderId ?? null}
                  narrow={false}
                  onClose={onClose}
                />
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    </ToastProvider>,
  );
  return { onClose };
};

describe("ListMoveDialog", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.moveListToFolder).mockReset();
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

  it("keeps move disabled until a different folder is chosen", () => {
    renderDialog({ folderId: "root" });

    expect(screen.getByTestId("list-move-submit")).toBeDisabled();
    fireEvent.click(screen.getByTestId("list-move-no-folder-personal"));
    expect(screen.getByTestId("list-move-submit")).toBeEnabled();
  });

  it("disables the folder the list is already in", () => {
    renderDialog({ folderId: "root" });

    expect(screen.getByTestId("list-move-tree-personal")).toBeVisible();
    expect(screen.getByRole("treeitem", { name: /Groceries/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("moves the list into the chosen folder and closes", async () => {
    vi.mocked(webListsClient.moveListToFolder).mockResolvedValue({} as never);
    const { onClose } = renderDialog({ folderId: null });

    fireEvent.click(rowOf("Errands"));
    fireEvent.click(screen.getByTestId("list-move-submit"));

    await waitFor(() =>
      expect(webListsClient.moveListToFolder).toHaveBeenCalledWith("list-1", "other", undefined),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("sends the family when the list belongs to a family", async () => {
    vi.mocked(webListsClient.moveListToFolder).mockResolvedValue({} as never);
    renderDialog({ folderId: null, ownerFamilyId: "fam-1" });

    fireEvent.click(rowOf("Chores"));
    fireEvent.click(screen.getByTestId("list-move-submit"));

    await waitFor(() =>
      expect(webListsClient.moveListToFolder).toHaveBeenCalledWith(
        "list-1",
        "family-root",
        "fam-1",
      ),
    );
  });
});
