// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen, within } from "@testing-library/react";
import type { ParseKeys } from "i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { LinkedItems } from "./linked-items.js";
import type { LinkedItem, LinkedItemsProps } from "./types.js";

const ITEMS: readonly LinkedItem[] = [
  { id: "1", entityType: "list", title: "Groceries", onActivate: vi.fn(), onRemove: vi.fn() },
  { id: "2", entityType: "note", title: "Packing", onActivate: vi.fn(), onRemove: vi.fn() },
  { id: "3", entityType: "file", isFolder: true, title: "Receipts", onRemove: vi.fn() },
  { id: "4", entityType: "calendar-event", title: "Dentist", onActivate: vi.fn() },
];

const testTextId = (key: string): ParseKeys => `linkedItemsTest.${key}` as ParseKeys;

const linkedItems = (props: Partial<LinkedItemsProps> = {}) => (
  <LinkedItems
    status="ready"
    items={ITEMS}
    mode="view"
    testIdPrefix="things"
    heading={{ id: "things-heading", textId: testTextId("heading") }}
    emptyTextId={testTextId("empty")}
    failedTextId={testTextId("failed")}
    retryTextId={testTextId("retry")}
    onRetry={vi.fn()}
    {...props}
  />
);

const rowTitles = () =>
  screen.getAllByTestId("entity-link-title").map((title) => title.textContent);

describe("LinkedItems", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists events, files, notes and lists in that order under one heading with a count", () => {
    renderWithI18n(linkedItems());

    expect(rowTitles()).toEqual(["Dentist", "Receipts", "Packing", "Groceries"]);
    expect(screen.getByRole("list")).toHaveAccessibleName("Linked items");
    expect(screen.getByTestId("things-count")).toHaveTextContent("4");
  });

  it("opens an item by click, Enter and Space", () => {
    const onActivate = vi.fn();
    renderWithI18n(
      linkedItems({ items: [{ id: "1", entityType: "note", title: "Packing", onActivate }] }),
    );
    const row = screen.getByRole("button", { name: "Packing, Note" });

    fireEvent.click(row);
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });

    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it("keeps an item without an open action out of the tab order and still names its type", () => {
    renderWithI18n(linkedItems());
    const row = screen.getAllByTestId("entity-link-row")[1] as HTMLElement;

    expect(within(row).queryByRole("button")).toBeNull();
    expect(row).toHaveTextContent("Folder");
    expect(row).toHaveAttribute("data-tone", "folder");
  });

  it("offers no remove control in view mode", () => {
    renderWithI18n(linkedItems());

    expect(screen.queryByTestId("entity-link-remove")).toBeNull();
  });

  it("removes an item with a button beside the open control, not inside it", () => {
    const onRemove = vi.fn();
    const onActivate = vi.fn();
    renderWithI18n(
      linkedItems({
        mode: "edit",
        items: [{ id: "1", entityType: "note", title: "Packing", onActivate, onRemove }],
      }),
    );
    const open = screen.getByRole("button", { name: "Packing, Note" });
    const remove = screen.getByRole("button", { name: "Remove link to Packing, Note" });

    fireEvent.click(remove);

    expect(open).not.toContainElement(remove);
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("moves focus to the add control once the removed item is gone", () => {
    const props = { mode: "edit" as const, addAction: <button type="button">Add</button> };
    const { rerender } = renderWithI18n(linkedItems(props));
    const remove = screen.getByRole("button", { name: "Remove link to Packing, Note" });
    remove.focus();
    fireEvent.click(remove);
    remove.blur();

    rerender(linkedItems({ ...props, items: ITEMS.filter((item) => item.id !== "2") }));

    expect(screen.getByRole("button", { name: "Add" })).toHaveFocus();
  });

  it("leaves focus alone when an item disappears without being removed here", () => {
    const props = { mode: "edit" as const, addAction: <button type="button">Add</button> };
    const { rerender } = renderWithI18n(linkedItems(props));

    rerender(linkedItems({ ...props, items: [] }));

    expect(screen.getByRole("button", { name: "Add" })).not.toHaveFocus();
  });

  it("forgets a cancelled removal, so a later disappearance does not move focus", () => {
    const props = { mode: "edit" as const, addAction: <button type="button">Add</button> };
    const { rerender } = renderWithI18n(linkedItems(props));
    const remove = screen.getByRole("button", { name: "Remove link to Packing, Note" });
    fireEvent.click(remove);
    remove.blur();
    remove.focus();
    remove.blur();

    rerender(linkedItems({ ...props, items: ITEMS.filter((item) => item.id !== "2") }));

    expect(screen.getByRole("button", { name: "Add" })).not.toHaveFocus();
  });

  it("focuses the remove button when it is used, so a cancel can return there", () => {
    renderWithI18n(linkedItems({ mode: "edit" }));
    const remove = screen.getByRole("button", { name: "Remove link to Packing, Note" });

    fireEvent.click(remove);

    expect(remove).toHaveFocus();
  });

  it("ignores other keys on an item", () => {
    const onActivate = vi.fn();
    renderWithI18n(
      linkedItems({ items: [{ id: "1", entityType: "note", title: "Packing", onActivate }] }),
    );
    const row = screen.getByRole("button", { name: "Packing, Note" });

    fireEvent.keyDown(row, { key: "a" });
    fireEvent.keyDown(row, { key: "Tab" });
    fireEvent.keyDown(row, { key: "Escape" });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it("keeps the full text of a long title available on the shortened title", () => {
    const title = "Very long scanned warranty certificate for the kitchen dishwasher, signed.pdf";
    renderWithI18n(linkedItems({ items: [{ id: "1", entityType: "file", title }] }));

    expect(screen.getByTestId("entity-link-title")).toHaveAttribute("title", title);
  });

  it("names a list as a list and marks it with the checklist icon", () => {
    renderWithI18n(linkedItems());
    const row = screen.getByRole("button", { name: "Groceries, List" });

    expect(row.querySelector('[data-icon="checklist"]')).not.toBeNull();
  });

  it("says when nothing is linked and keeps the add control", () => {
    renderWithI18n(linkedItems({ items: [], addAction: <button type="button">Add</button> }));

    expect(screen.getByTestId("things-empty")).toHaveTextContent("Nothing linked");
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    expect(screen.queryByTestId("things-count")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("shows a skeleton and no add control while loading", async () => {
    renderWithI18n(
      linkedItems({ status: "loading", addAction: <button type="button">Add</button> }),
    );

    expect(await screen.findByTestId("things-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("reports a failed load and retries", () => {
    const onRetry = vi.fn();
    renderWithI18n(linkedItems({ status: "failed", onRetry }));

    expect(screen.getByRole("alert")).toHaveTextContent("Links could not be loaded");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("has no heading when none is given", () => {
    renderWithI18n(linkedItems({ heading: undefined }));

    expect(screen.queryByText("Linked items")).toBeNull();
    expect(screen.queryByTestId("things-count")).toBeNull();
  });
});
