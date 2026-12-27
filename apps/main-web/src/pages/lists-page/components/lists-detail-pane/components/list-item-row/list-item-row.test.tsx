// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ListItem } from "../../../../../../lists/items/types.js";
import { buildListItem } from "../../../../../../lists/items/test/list-item-fixtures.js";
import { ListItemRow } from "./list-item-row.js";

const handlers = () => ({
  onToggle: vi.fn(),
  onStatus: vi.fn(),
  onAssignee: vi.fn(),
  onEditText: vi.fn(),
  onTrash: vi.fn(),
});

describe("ListItemRow", () => {
  it("checks the item from its checkbox", () => {
    const rowHandlers = handlers();
    render(
      <ListItemRow item={buildListItem()} readOnly={false} assignees={[]} handlers={rowHandlers} />,
    );

    fireEvent.click(screen.getByTestId("list-item-checkbox"));

    expect(rowHandlers.onToggle).toHaveBeenCalledWith(
      expect.objectContaining({ text: "Milk" }),
      true,
    );
  });

  it("shows no checkbox change or menus for a read-only item", () => {
    const rowHandlers = handlers();
    render(<ListItemRow item={buildListItem()} readOnly assignees={[]} handlers={rowHandlers} />);

    expect(screen.getByTestId("list-item-checkbox")).toBeDisabled();
    expect(screen.queryByTestId("list-item-actions")).not.toBeInTheDocument();
    expect(screen.queryByTestId("list-item-assignee")).not.toBeInTheDocument();
  });

  it("shows the name of the assignee to a read-only viewer", () => {
    const assignees = [{ value: "ben", label: "Ben" }];
    render(
      <ListItemRow
        item={buildListItem({ assigneeUserId: "ben" as ListItem["assigneeUserId"] })}
        readOnly
        assignees={assignees}
        handlers={handlers()}
      />,
    );

    expect(screen.getByTestId("list-item-assignee-status")).toHaveTextContent("Ben");
    expect(screen.queryByTestId("list-item-assignee")).not.toBeInTheDocument();
  });

  it("shows Assigned without a name when the assignee is not in the options", () => {
    render(
      <ListItemRow
        item={buildListItem({ assigneeUserId: "dan" as ListItem["assigneeUserId"] })}
        readOnly
        assignees={[]}
        handlers={handlers()}
      />,
    );

    expect(screen.getByTestId("list-item-assignee-status")).toHaveTextContent("Assigned");
  });

  it("shows no assignee to a read-only viewer when the item is unassigned", () => {
    render(<ListItemRow item={buildListItem()} readOnly assignees={[]} handlers={handlers()} />);

    expect(screen.queryByTestId("list-item-assignee-status")).not.toBeInTheDocument();
  });

  it("names an assignee it cannot resolve as assigned, not unassigned", () => {
    render(
      <ListItemRow
        item={buildListItem({ assigneeUserId: "dan" as ListItem["assigneeUserId"] })}
        readOnly={false}
        assignees={[]}
        handlers={handlers()}
      />,
    );

    expect(screen.getByTestId("list-item-assignee")).toHaveAttribute(
      "aria-label",
      "Assigned, change assignee of Milk",
    );
  });
});
