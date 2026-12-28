// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { PlannerViewToggle } from "../planner-view-toggle/planner-view-toggle.js";
import {
  phoneHeaderStyle,
  phoneHeadingStyle,
  phoneTitleStyle,
  wideHeaderStyle,
  wideTitleStyle,
} from "./styles.js";
import type { PlannerViewHeaderProps } from "./types.js";

export const PlannerViewHeader = ({ wide, date, view, actions }: PlannerViewHeaderProps) => {
  const heading = (
    <Text
      variant="heading"
      textId="food.planner.heading"
      style={wide ? undefined : phoneHeadingStyle}
    />
  );
  const viewToggle = <PlannerViewToggle view={view} date={date} wide={wide} />;

  return wide ? (
    <div style={wideHeaderStyle}>
      <div style={wideTitleStyle}>
        {heading}
        {viewToggle}
      </div>
      {actions}
    </div>
  ) : (
    <div style={phoneHeaderStyle}>
      <div style={phoneTitleStyle}>
        {heading}
        {actions}
      </div>
      {viewToggle}
    </div>
  );
};
