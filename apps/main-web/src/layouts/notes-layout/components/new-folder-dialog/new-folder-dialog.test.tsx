// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createNoteFolder } from "../../../../notes/create-note-folder.js";
import type { NotesFamily } from "../../../../notes/types.js";
import { NewFolderDialog } from "./new-folder-dialog.js";
import type { NewFolderDialogProps } from "./types.js";

vi.mock("../../../../notes/create-note-folder.js", () => ({ createNoteFolder: vi.fn() }));
vi.mock("../../../../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast: vi.fn(), dismissToast: vi.fn() }),
}));

const FOCUSABLE_SELECTOR = "select, input, button, textarea";

const KOWALSKI: NotesFamily = { id: "family-1", name: "Kowalski" };
const NOWAK: NotesFamily = { id: "family-2", name: "Nowak" };

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
    this.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

beforeEach(() => {
  vi.mocked(createNoteFolder).mockReset();
  vi.mocked(createNoteFolder).mockResolvedValue({} as never);
});

afterEach(() => {
  cleanup();
});

const renderDialog = (overrides: Partial<NewFolderDialogProps> = {}) => {
  const onCreated = vi.fn();
  const onClose = vi.fn();
  render(
    <NewFolderDialog
      owner="personal"
      parentId={null}
      parentName={null}
      destination={{ kind: "choose", families: [KOWALSKI, NOWAK] }}
      onCreated={onCreated}
      onClose={onClose}
      {...overrides}
    />,
  );
  return { onCreated };
};

const createTrips = async () => {
  fireEvent.change(screen.getByTestId("new-folder-name"), { target: { value: "Trips" } });
  fireEvent.click(screen.getByTestId("new-folder-submit"));
  await act(async () => {
    await Promise.resolve();
  });
};

describe("NewFolderDialog", () => {
  it("preselects the owner the dialog was opened for", () => {
    renderDialog({ owner: KOWALSKI.id });

    expect(screen.getByTestId("new-folder-destination")).toHaveValue(KOWALSKI.id);
  });

  it("focuses the folder name when the dialog opens, not the Create in select above it", () => {
    renderDialog();

    expect(screen.getByTestId("new-folder-name")).toHaveFocus();
  });

  it("offers Personal and every family in the Create in select", () => {
    renderDialog();

    const options = within(screen.getByTestId("new-folder-destination")).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["Personal", "Kowalski", "Nowak"]);
  });

  it("creates at the top level of another owner when that owner is chosen", async () => {
    renderDialog({ owner: "personal", parentId: "folder-1", parentName: "Recipes" });
    expect(screen.getByText("In: Recipes")).toBeInTheDocument();

    fireEvent.change(screen.getByTestId("new-folder-destination"), {
      target: { value: KOWALSKI.id },
    });
    expect(screen.getByText("In: Top level")).toBeInTheDocument();
    await createTrips();
    await waitFor(() =>
      expect(createNoteFolder).toHaveBeenLastCalledWith(
        { scope: "family", familyId: KOWALSKI.id },
        "Trips",
        null,
      ),
    );
  });

  it("keeps the parent folder when the owner it belongs to stays selected", async () => {
    renderDialog({ owner: "personal", parentId: "folder-1", parentName: "Recipes" });

    fireEvent.change(screen.getByTestId("new-folder-destination"), {
      target: { value: KOWALSKI.id },
    });
    fireEvent.change(screen.getByTestId("new-folder-destination"), {
      target: { value: "personal" },
    });
    await createTrips();

    await waitFor(() =>
      expect(createNoteFolder).toHaveBeenLastCalledWith({ scope: "personal" }, "Trips", "folder-1"),
    );
  });

  it("reports the owner that received the folder once it is created", async () => {
    const { onCreated } = renderDialog({ owner: "personal" });

    fireEvent.change(screen.getByTestId("new-folder-destination"), {
      target: { value: NOWAK.id },
    });
    await createTrips();

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(NOWAK.id));
  });

  it("shows no Create in select for a subfolder, only the parent and its owner", () => {
    renderDialog({
      owner: "personal",
      parentId: "folder-1",
      parentName: "Recipes",
      destination: { kind: "fixed", folderName: "Recipes", ownerName: "Personal" },
    });

    expect(screen.queryByTestId("new-folder-destination")).toBeNull();
    expect(screen.getByText("In: Recipes - Personal")).toBeInTheDocument();
  });
});
