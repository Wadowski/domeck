// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItem } from "@offgrid/ui";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "../../../../files/files-api.js";
import type { RemoveLinkTarget } from "../../../../files/types.js";
import type { LinkPickerProps } from "../../../../link-picker/types.js";
import type { ListLinks } from "../../../../lists/types.js";
import { ListLinksSection } from "./list-links-section.js";
import type { ListLinksSectionProps } from "./types.js";

vi.mock("../../../../link-picker/link-picker.js", () => ({
  LinkPicker: (props: LinkPickerProps) => (
    <div
      data-testid="link-picker"
      data-subject={props.subject?.type}
      data-types={props.targetTypes.join(",")}
      data-linked-notes={[...props.linkedIdsByType.note].join(",")}
    />
  ),
}));

const note: LinkedItem = {
  onActivate: vi.fn(),
  id: "link-note",
  entityType: "note",
  title: "Holiday menu",
};
const file: LinkedItem = {
  onActivate: vi.fn(),
  id: "link-file",
  entityType: "file",
  title: "Recipe.pdf",
};
const event: LinkedItem = {
  onActivate: vi.fn(),
  id: "link-event",
  entityType: "calendar-event",
  title: "Dinner",
};
const REMOVE_TARGET = { id: "link-note" as RemoveLinkTarget["id"], title: "Holiday menu" };

const buildLinks = (overrides: Partial<ListLinks> = {}): ListLinks => ({
  status: "ready",
  links: [],
  items: [],
  removeTarget: null,
  familyId: null,
  linkedIdsByType: {
    "calendar-event": new Set(),
    file: new Set(),
    note: new Set(["note-1"]),
    list: new Set<string>(),
    meal: new Set<string>(),
  },
  cancelRemove: vi.fn(),
  retry: vi.fn(),
  reload: vi.fn(),
  ...overrides,
});

const renderSection = (
  links: Partial<ListLinks> = {},
  overrides: Partial<ListLinksSectionProps> = {},
) =>
  render(
    <ListLinksSection
      listId="l1"
      links={buildLinks(links)}
      compact={false}
      canEdit
      {...overrides}
    />,
  );

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ListLinksSection", () => {
  it("shows a skeleton and no button while the links load", async () => {
    renderSection({ status: "loading" });

    expect(await screen.findByTestId("list-links-skeleton")).toBeInTheDocument();
    expect(screen.queryByTestId("list-links-add")).toBeNull();
  });

  it("offers to try again when the links cannot load", () => {
    const retry = vi.fn();
    renderSection({ status: "failed", retry });

    expect(screen.getByRole("alert")).toHaveTextContent("Could not load the links.");
    fireEvent.click(screen.getByTestId("list-links-retry"));

    expect(retry).toHaveBeenCalledOnce();
  });

  it("says nothing is linked and offers to link an entity", () => {
    renderSection();

    expect(screen.getByTestId("list-links-section")).toHaveAccessibleName("Linked items");
    expect(screen.getByTestId("list-links-empty")).toHaveTextContent("No linked items yet");
    expect(screen.getByTestId("list-links-add")).toHaveAccessibleName("Link an entity");
  });

  it("lists the links in one list with a count", () => {
    renderSection({ items: [note, file, event] });

    expect(screen.getByTestId("list-links-count")).toHaveTextContent("3");
    expect(screen.getByRole("list", { name: "Linked items" }).children).toHaveLength(3);
  });

  it("is named Links and has no heading on a phone", () => {
    renderSection({}, { compact: true });

    expect(screen.getByTestId("list-links-section")).toHaveAccessibleName("Links");
    expect(screen.queryByText("Linked items")).toBeNull();
  });

  it("gives a view-only person no add, remove or confirmation", () => {
    renderSection(
      { items: [{ ...note, onRemove: vi.fn() }], removeTarget: REMOVE_TARGET },
      { canEdit: false },
    );

    expect(screen.getByRole("button", { name: "Holiday menu, Note" })).toBeInTheDocument();
    expect(screen.queryByTestId("list-links-add")).toBeNull();
    expect(screen.queryByTestId("entity-link-remove")).toBeNull();
    expect(screen.queryByRole("dialog", { name: "Remove link?" })).toBeNull();
  });

  it("opens the picker for the list with what is already linked", () => {
    renderSection();

    fireEvent.click(screen.getByTestId("list-links-add"));

    const picker = screen.getByTestId("link-picker");
    expect(picker).toHaveAttribute("data-subject", "list");
    expect(picker).toHaveAttribute("data-types", "calendar-event,note,list,file,meal");
    expect(picker).toHaveAttribute("data-linked-notes", "note-1");
  });

  it("reloads the links after a confirmed removal", async () => {
    vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const cancelRemove = vi.fn();
    const reload = vi.fn();
    renderSection({ items: [note], removeTarget: REMOVE_TARGET, cancelRemove, reload });

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    await waitFor(() => expect(reload).toHaveBeenCalledOnce());
    expect(cancelRemove).toHaveBeenCalledOnce();
  });

  it("has no accessibility violations with links", async () => {
    const { container } = renderSection({ items: [note, file, event] });

    expect((await axe.run(container)).violations).toEqual([]);
  });
});
