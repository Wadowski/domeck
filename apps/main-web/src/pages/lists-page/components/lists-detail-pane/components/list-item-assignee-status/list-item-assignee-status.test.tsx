// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListItemAssigneeStatus } from "./list-item-assignee-status.js";

describe("ListItemAssigneeStatus", () => {
  it("shows the name of a known assignee and announces that it is assigned to them", () => {
    render(<ListItemAssigneeStatus name="Ben" placement="desktop" />);

    const status = screen.getByTestId("list-item-assignee-status");
    expect(status).toHaveTextContent("Ben");
    expect(status).toHaveTextContent("Assigned to Ben");
  });

  it("shows Assigned and no name when the assignee cannot be named", () => {
    render(<ListItemAssigneeStatus name={undefined} placement="phone" />);

    const status = screen.getByTestId("list-item-assignee-status");
    expect(status).toHaveTextContent("Assigned");
    expect(status).not.toHaveTextContent("Ben");
  });
});
