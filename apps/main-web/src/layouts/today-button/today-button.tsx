// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { todayLabelStyle, todayTouchLabelStyle } from "./styles.js";
import type { TodayButtonProps } from "./types.js";

export const TodayButton = ({ onClick, testId, touch }: TodayButtonProps) => (
  <Button
    variant="secondary"
    size={touch ? "icon" : "small"}
    onClick={onClick}
    data-testid={testId}
  >
    <span style={touch ? todayTouchLabelStyle : todayLabelStyle}>
      <Text variant="action" element="span" textId="food.planner.today" />
    </span>
  </Button>
);
