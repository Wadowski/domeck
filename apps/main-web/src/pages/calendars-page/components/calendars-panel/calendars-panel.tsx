// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useNavigate, useOutletContext } from "react-router-dom";
import { AsyncResourceView } from "../../../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../../../async-resource/to-async-resource.js";
import { CalendarListSkeleton } from "../../../../calendars/components/calendar-list-skeleton/calendar-list-skeleton.js";
import type { ShellContext } from "../../../../types.js";
import { calendarsHeaderStyle, calendarsPageStyle } from "./styles.js";
import { CalendarSectionList } from "./components/calendar-section-list/calendar-section-list.js";

export const CalendarsPanel = () => {
  const { calendars: calendarsState } = useOutletContext<ShellContext>();
  const navigate = useNavigate();
  const { calendars, listStatus, refreshCalendars } = calendarsState;

  return (
    <div style={calendarsPageStyle} data-testid="calendars-panel">
      <div style={calendarsHeaderStyle}>
        <Text variant="heading" textId="calendar.calendars.heading" />
        <Button
          variant="primary"
          data-testid="calendars-new"
          onClick={() => navigate("/calendar/new")}
        >
          <Text variant="action" textId="calendar.calendars.create" />
        </Button>
      </div>
      <AsyncResourceView
        resource={toAsyncResource(listStatus, calendars)}
        skeleton={<CalendarListSkeleton />}
        isEmpty={(items) => items.length === 0}
        empty={<Text variant="body" textId="calendar.calendars.empty" />}
        errorTextId="calendar.calendars.loadFailed"
        onRetry={refreshCalendars}
      >
        {(items) => <CalendarSectionList calendars={items} />}
      </AsyncResourceView>
    </div>
  );
};
