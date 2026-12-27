// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { todayLabelStyle } from "./styles.js";
import type { TodayButtonProps } from "./types.js";

export const TodayButton = ({ onClick, testId }: TodayButtonProps) => (
  <Button variant="secondary" size="small" onClick={onClick} data-testid={testId}>
    <span style={todayLabelStyle}>
      <Text variant="action" element="span" textId="food.planner.today" />
    </span>
  </Button>
);
