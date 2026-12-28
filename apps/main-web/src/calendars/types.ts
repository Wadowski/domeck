// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  calendarSchema,
  createCalendarRequestSchema,
  updateCalendarRequestSchema,
} from "@offgrid/contracts";

export type Calendar = ReturnType<typeof calendarSchema.parse>;
export type CreateCalendarInput = ReturnType<typeof createCalendarRequestSchema.parse>;
export type UpdateCalendarInput = ReturnType<typeof updateCalendarRequestSchema.parse>;

export type CalendarSaveStatus = "idle" | "submitting" | "failed";

export type CalendarSection = {
  readonly key: string;
  readonly familyName: string | undefined;
  readonly calendars: readonly Calendar[];
};

export type TitledCalendarSection = CalendarSection & {
  readonly title: string;
};

export type CollapsibleCalendarSection = TitledCalendarSection & {
  readonly expanded: boolean;
  readonly onToggle: () => void;
  readonly testId: string;
};
