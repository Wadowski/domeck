// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DisclosureSection } from "@offgrid/ui";
import { useCollapsibleCalendarSections } from "../../../../../../calendars/use-collapsible-calendar-sections.js";
import { CalendarSidebarToggleRow } from "../calendar-sidebar-toggle-row/calendar-sidebar-toggle-row.js";
import type { CalendarSidebarListProps } from "./types.js";
import { calendarListStyle, calendarSectionsStyle } from "./styles.js";

export const CalendarSidebarList = ({ calendars, hidden, onToggle }: CalendarSidebarListProps) => {
  const sections = useCollapsibleCalendarSections(calendars);

  if (sections.length === 0) {
    return null;
  }

  return (
    <div style={calendarSectionsStyle} data-testid="sidebar-calendar-list">
      {sections.map((section) => (
        <DisclosureSection
          key={section.key}
          title={section.title}
          expanded={section.expanded}
          onToggle={section.onToggle}
          testId={section.testId}
        >
          <ul style={calendarListStyle}>
            {section.calendars.map((calendar) => (
              <li key={calendar.id}>
                <CalendarSidebarToggleRow
                  calendar={calendar}
                  checked={!hidden.has(calendar.id)}
                  onToggle={onToggle}
                />
              </li>
            ))}
          </ul>
        </DisclosureSection>
      ))}
    </div>
  );
};
