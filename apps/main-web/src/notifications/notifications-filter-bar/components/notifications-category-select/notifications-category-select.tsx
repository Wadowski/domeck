// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { notificationCategorySchema } from "@offgrid/contracts";
import { CountPill, Select } from "@offgrid/ui";
import { useId } from "react";
import { CATEGORY_SELECT_OPTIONS } from "../../../constants.js";
import { toFilterOption } from "../../../to-filter-option.js";
import { categorySelectAccent, notificationsCategorySelectStyle } from "./styles.js";
import type { NotificationsCategorySelectProps } from "./types.js";

export const NotificationsCategorySelect = ({
  selectedOption,
  totalForSelected,
  onSelect,
}: NotificationsCategorySelectProps) => {
  const isCategorySelected = notificationCategorySchema.safeParse(selectedOption).success;
  const countId = useId();
  return (
    <span style={notificationsCategorySelectStyle}>
      <Select
        labelTextId="notifications.filters.category"
        options={CATEGORY_SELECT_OPTIONS}
        value={isCategorySelected ? selectedOption : ""}
        accent={isCategorySelected ? categorySelectAccent : undefined}
        onChange={(event) => {
          onSelect(toFilterOption(event.target.value));
        }}
        aria-describedby={isCategorySelected ? countId : undefined}
        data-testid="notifications-filter-category"
      />
      {isCategorySelected ? (
        <span id={countId}>
          <CountPill count={totalForSelected} testId="notifications-filter-count" />
        </span>
      ) : null}
    </span>
  );
};
