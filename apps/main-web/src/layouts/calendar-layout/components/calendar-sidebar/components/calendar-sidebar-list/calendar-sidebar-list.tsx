// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DisclosureSection } from "@offgrid/ui";
import { useCalendarSections } from "../../../../../../calendars/use-calendar-sections.js";
import { useCollapsedCalendarSections } from "../../../../../../calendars/use-collapsed-calendar-sections.js";
import { CalendarSidebarToggleRow } from "../calendar-sidebar-toggle-row/calendar-sidebar-toggle-row.js";
import type { CalendarSidebarListProps } from "./types.js";
import { calendarListStyle, calendarSectionsStyle } from "./styles.js";

export const CalendarSidebarList = ({ calendars, hidden, onToggle }: CalendarSidebarListProps) => {
  const sections = useCalendarSections(calendars);
  const { collapsed, toggleSection } = useCollapsedCalendarSections();

  if (sections.length === 0) {
    return null;
  }

  return (
    <div style={calendarSectionsStyle} data-testid="sidebar-calendar-list">
      {sections.map((section) => (
        <DisclosureSection
          key={section.key}
          title={section.title}
          expanded={!collapsed.has(section.key)}
          onToggle={() => toggleSection(section.key)}
          testId={`calendar-section-${section.key}`}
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
