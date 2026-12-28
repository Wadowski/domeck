// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MissingIngredientPrompt } from "./missing-ingredient-prompt.js";

describe("MissingIngredientPrompt", () => {
  afterEach(() => {
    cleanup();
  });

  it("states that no ingredient matches the search", () => {
    render(<MissingIngredientPrompt onCreate={vi.fn()} />);
    expect(screen.getByText("No ingredients match your search").getAttribute("role")).toBe(
      "status",
    );
  });

  it("offers a text button to create a new ingredient", () => {
    render(<MissingIngredientPrompt onCreate={vi.fn()} />);
    expect(screen.getByTestId("missing-ingredient-create").textContent).toBe(
      "Can't find it? Create a new ingredient",
    );
  });

  it("calls onCreate when the offer is clicked", () => {
    const onCreate = vi.fn();
    render(<MissingIngredientPrompt onCreate={onCreate} />);
    fireEvent.click(screen.getByTestId("missing-ingredient-create"));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });
});
