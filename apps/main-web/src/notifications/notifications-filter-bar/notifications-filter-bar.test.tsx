// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { notificationCategorySchema } from "@offgrid/contracts";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { en } from "../../i18n/catalogs/en.js";
import type { NotificationFilterOption, NotificationsLayout } from "../types.js";
import { NotificationsFilterBar } from "./notifications-filter-bar.js";

const renderBar = (
  layout: NotificationsLayout,
  selectedOption: NotificationFilterOption = "all",
  onSelect = vi.fn(),
) =>
  render(
    <NotificationsFilterBar
      layout={layout}
      selectedOption={selectedOption}
      totalForSelected={7}
      onSelect={onSelect}
    />,
  );

const categorySelect = (): HTMLSelectElement =>
  screen.getByRole<HTMLSelectElement>("combobox", { name: "Category" });

describe("NotificationsFilterBar", () => {
  afterEach(() => {
    cleanup();
  });

  it("offers All categories and then every category of the contract", () => {
    renderBar("phone");

    expect([...categorySelect().options].map((option) => [option.value, option.text])).toEqual([
      ["", "All categories"],
      ...notificationCategorySchema.options.map((category) => [
        category,
        en.notifications.filters[category],
      ]),
    ]);
  });

  it("shows the sort label on desktop", () => {
    renderBar("desktop");

    expect(screen.getByText("Newest first")).toBeInTheDocument();
  });

  it.each(["phone", "popover"] as const)("hides the sort label and wraps on %s", (layout) => {
    renderBar(layout);

    expect(screen.queryByText("Newest first")).toBeNull();
    const controls = screen.getByTestId("notifications-filter-all").parentElement!;
    expect(controls).toHaveStyle({ flexWrap: "wrap" });
  });

  it("shows the total on the selected chip only and selects Unread", () => {
    const onSelect = vi.fn();
    renderBar("phone", "all", onSelect);

    expect(screen.getByTestId("notifications-filter-all")).toHaveTextContent(/^All 7$/);
    expect(screen.queryByTestId("notifications-filter-count")).toBeNull();
    expect(categorySelect()).toHaveValue("");
    fireEvent.click(screen.getByTestId("notifications-filter-unread"));

    expect(onSelect).toHaveBeenCalledWith("unread");
  });

  it("selects a category from the dropdown", () => {
    const onSelect = vi.fn();
    renderBar("popover", "all", onSelect);

    fireEvent.change(categorySelect(), { target: { value: "lists" } });

    expect(onSelect).toHaveBeenCalledWith("lists");
  });

  it("shows the selected category with its total and no total on the chips", () => {
    renderBar("desktop", "lists");

    expect(categorySelect()).toHaveValue("lists");
    expect(screen.getByTestId("notifications-filter-count")).toHaveTextContent("7");
    expect(screen.getByTestId("notifications-filter-category")).toHaveAccessibleDescription("7");
    expect(screen.getByTestId("notifications-filter-all")).toHaveTextContent(/^All$/);
    expect(screen.getByTestId("notifications-filter-unread")).toHaveTextContent(/^Unread$/);
  });

  it("returns to All when All categories is chosen", () => {
    const onSelect = vi.fn();
    renderBar("phone", "lists", onSelect);

    fireEvent.change(categorySelect(), { target: { value: "" } });

    expect(onSelect).toHaveBeenCalledWith("all");
  });

  it("has no axe violations", async () => {
    const { container } = renderBar("desktop", "lists");

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);
});
