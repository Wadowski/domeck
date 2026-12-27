// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ListItem } from "../../../../../../lists/items/types.js";
import { buildListItem } from "../../../../../../lists/items/test/list-item-fixtures.js";
import { MobileItemRow } from "./mobile-item-row.js";

const ASSIGNEES = [{ value: "u2", label: "Ben Kowalski" }];

const renderRow = (overrides: Parameters<typeof buildListItem>[0] = {}, readOnly = false) => {
  const item = buildListItem(overrides);
  const handlers = {
    onToggle: vi.fn(),
    onStatus: vi.fn(),
    onAssignee: vi.fn(),
    onEditText: vi.fn(),
    onTrash: vi.fn(),
  };
  const onOpenActions = vi.fn();
  const onOpenAssignee = vi.fn();
  render(
    <ul>
      <MobileItemRow
        item={item}
        readOnly={readOnly}
        assignees={ASSIGNEES}
        handlers={handlers}
        isEditing={false}
        onStopEditing={vi.fn()}
        onOpenActions={onOpenActions}
        onOpenAssignee={onOpenAssignee}
      />
    </ul>,
  );
  return { item, handlers, onOpenActions, onOpenAssignee };
};

describe("MobileItemRow", () => {
  it("checks the item from its checkbox", () => {
    const { item, handlers } = renderRow();

    fireEvent.click(screen.getByTestId("list-item-checkbox"));

    expect(handlers.onToggle).toHaveBeenCalledWith(item, true);
  });

  it("opens the item actions from the row", () => {
    const { item, onOpenActions } = renderRow();

    fireEvent.click(screen.getByRole("button", { name: "Actions for Milk" }));

    expect(onOpenActions).toHaveBeenCalledWith(item);
  });

  it("opens the assignee sheet from the assignee control", () => {
    const { item, onOpenAssignee } = renderRow();

    fireEvent.click(screen.getByTestId("list-item-assignee"));

    expect(onOpenAssignee).toHaveBeenCalledWith(item);
  });

  it("shows no actions for a read-only item", () => {
    renderRow({}, true);

    expect(screen.getByTestId("list-item-checkbox")).toBeDisabled();
    expect(screen.queryByTestId("list-item-actions")).toBeNull();
    expect(screen.queryByTestId("list-item-assignee")).toBeNull();
  });

  it("shows the name of the assignee to a read-only viewer on a phone", () => {
    renderRow({ assigneeUserId: "u2" as ListItem["assigneeUserId"] }, true);

    expect(screen.getByTestId("list-item-assignee-status")).toHaveTextContent("Ben Kowalski");
  });

  it("shows Assigned without a name when the assignee is not in the options", () => {
    renderRow({ assigneeUserId: "u9" as ListItem["assigneeUserId"] }, true);

    expect(screen.getByTestId("list-item-assignee-status")).toHaveTextContent("Assigned");
    expect(screen.getByTestId("list-item-assignee-status")).not.toHaveTextContent("Ben");
  });

  it("names an assignee it cannot resolve as assigned in the assignee control", () => {
    renderRow({ assigneeUserId: "u9" as ListItem["assigneeUserId"] });

    expect(screen.getByTestId("list-item-assignee")).toHaveAttribute(
      "aria-label",
      "Assigned, change assignee of Milk",
    );
  });
});
