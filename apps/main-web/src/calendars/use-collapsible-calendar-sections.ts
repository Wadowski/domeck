// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Calendar, CollapsibleCalendarSection } from "./types.js";
import { useCalendarSections } from "./use-calendar-sections.js";
import { useCollapsedCalendarSections } from "./use-collapsed-calendar-sections.js";

export const useCollapsibleCalendarSections = (
  calendars: readonly Calendar[],
): CollapsibleCalendarSection[] => {
  const sections = useCalendarSections(calendars);
  const { collapsed, toggleSection } = useCollapsedCalendarSections();

  return sections.map((section) => ({
    ...section,
    expanded: !collapsed.has(section.key),
    onToggle: () => toggleSection(section.key),
    testId: `calendar-section-${section.key}`,
  }));
};
