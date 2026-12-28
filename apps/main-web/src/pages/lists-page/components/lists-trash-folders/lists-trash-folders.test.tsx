// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ListFolder, ListFoldersState } from "../../../../lists/types.js";
import { useRestoreListFolder } from "../../../../lists/folders/use-restore-list-folder.js";
import type { FamilySummary } from "../../../../types.js";
import { ListsTrashFolders } from "./lists-trash-folders.js";

vi.mock("../../../../lists/folders/use-restore-list-folder.js", () => ({
  useRestoreListFolder: vi.fn(),
}));

const families: readonly FamilySummary[] = [{ id: "f1", name: "Kowalski" }];

const trashedFolder = (id: string, name: string, ownerFamilyId: string | null): ListFolder =>
  ({
    id,
    name,
    ownerFamilyId,
    deletedAt: "2026-12-18T10:00:00.000Z",
    updatedAt: "2026-12-18T10:00:00.000Z",
  }) as unknown as ListFolder;

const state = (overrides: Partial<ListFoldersState> = {}): ListFoldersState => ({
  status: "ready",
  folders: [],
  refresh: vi.fn(async () => undefined),
  ...overrides,
});

describe("ListsTrashFolders", () => {
  beforeEach(() => {
    vi.mocked(useRestoreListFolder).mockReturnValue({ status: "idle", restore: vi.fn() });
  });

  afterEach(cleanup);

  it("renders nothing while folders are loading", () => {
    render(<ListsTrashFolders state={state({ status: "loading" })} families={families} />);

    expect(screen.queryByTestId("lists-trash-folders")).toBeNull();
  });

  it("renders nothing when no folder is in the trash", () => {
    render(<ListsTrashFolders state={state()} families={families} />);

    expect(screen.queryByTestId("lists-trash-folders")).toBeNull();
  });

  it("lists a personal folder by name and a family folder with its family", () => {
    render(
      <ListsTrashFolders
        state={state({
          folders: [trashedFolder("d1", "Pantry", null), trashedFolder("d2", "Chores", "f1")],
        })}
        families={families}
      />,
    );

    const rows = screen.getAllByTestId("trash-folder-row");
    expect(rows[0]).toHaveTextContent("Pantry");
    expect(rows[1]).toHaveTextContent("Chores - Kowalski");
  });

  it("restores the folder from its row", () => {
    const restore = vi.fn();
    vi.mocked(useRestoreListFolder).mockReturnValue({ status: "idle", restore });

    render(
      <ListsTrashFolders
        state={state({ folders: [trashedFolder("d1", "Pantry", null)] })}
        families={families}
      />,
    );
    fireEvent.click(screen.getByTestId("trash-folder-restore"));

    expect(restore).toHaveBeenCalledWith("d1");
  });

  it("shows the load error with a retry that refreshes the folders", () => {
    const refresh = vi.fn(async () => undefined);

    render(<ListsTrashFolders state={state({ status: "failed", refresh })} families={families} />);
    fireEvent.click(screen.getByTestId("lists-list-retry"));

    expect(screen.getByTestId("lists-list-error")).toBeInTheDocument();
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
