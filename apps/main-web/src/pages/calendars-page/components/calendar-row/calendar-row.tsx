// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { NavLink } from "react-router-dom";
import { calendarAccentColor } from "../../../../calendars/calendar-accents.js";
import type { CalendarRowProps } from "./types.js";
import { calendarRowNameStyle, calendarRowStyle, colorDotStyle } from "./styles.js";

export const CalendarRow = ({ calendar }: CalendarRowProps) => (
  <NavLink
    to={`/calendar/${calendar.id}`}
    className="og-focusable"
    style={({ isActive }) => calendarRowStyle(isActive)}
    data-testid="calendar-row"
  >
    <span
      aria-hidden="true"
      style={colorDotStyle(calendarAccentColor(calendar.color).background)}
    />
    <Text variant="body" element="span" style={calendarRowNameStyle} value={calendar.name} />
    {calendar.isDefault && (
      <Tag tone="accent">
        <Text variant="caption" textId="calendar.calendars.default" />
      </Tag>
    )}
  </NavLink>
);
