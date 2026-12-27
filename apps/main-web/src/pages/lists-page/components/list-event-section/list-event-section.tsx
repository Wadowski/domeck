// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkedItemList, LinkedItemsSkeleton, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { AsyncResourceFailed } from "../../../../async-resource/async-resource-failed/async-resource-failed.js";
import { CALENDAR_PROBLEM_TEXT_IDS } from "../../../../lists/constants.js";
import { ListEventButton } from "../list-event-button/list-event-button.js";
import { ListEventDialog } from "../list-event-dialog/list-event-dialog.js";
import {
  listEventBarStyle,
  listEventLinksStyle,
  listEventMessageStyle,
  listEventSectionStyle,
} from "./styles.js";
import type { ListEventSectionProps } from "./types.js";

export const ListEventSection = ({
  listId,
  listTitle,
  canCreate,
  compact,
  creation,
  links,
}: ListEventSectionProps) => {
  const { t } = useTranslation();
  const events = links.items.filter((item) => item.entityType === "calendar-event");
  const nothingToShow =
    links.status === "loading" || (links.status === "ready" && events.length === 0);

  if (!canCreate && nothingToShow) {
    return null;
  }

  const showsRows = links.status === "loading" || events.length > 0;

  const renderLinks = () => {
    if (links.status === "loading") {
      return <LinkedItemsSkeleton rows={1} testId="list-event-links-skeleton" />;
    }
    if (links.status === "failed") {
      return <AsyncResourceFailed errorTextId="lists.event.loadFailed" onRetry={links.retry} />;
    }
    if (events.length > 0) {
      return <LinkedItemList items={events} mode="view" />;
    }
    if (compact) {
      return null;
    }
    return (
      <div style={listEventMessageStyle}>
        <Text variant="subheading" textId="lists.event.emptyTitle" />
        <Text variant="caption" textId="lists.event.emptyBody" />
      </div>
    );
  };

  return (
    <>
      <section
        style={compact ? listEventSectionStyle(showsRows) : listEventBarStyle(showsRows)}
        data-testid="list-event-section"
        aria-label={t("lists.event.sectionLabel")}
      >
        {compact ? renderLinks() : <div style={listEventLinksStyle}>{renderLinks()}</div>}
        {creation.calendarProblem === null ? null : (
          <Text
            variant="error"
            role="alert"
            textId={CALENDAR_PROBLEM_TEXT_IDS[creation.calendarProblem]}
          />
        )}
        {canCreate ? (
          <ListEventButton
            variant={compact ? "ghost" : "primary"}
            fullWidth={compact}
            isPreparing={creation.isPreparing}
            onCreate={creation.start}
          />
        ) : null}
      </section>
      {creation.isCreating && canCreate ? (
        <ListEventDialog
          listId={listId}
          listTitle={listTitle}
          listFamilyId={links.familyId}
          onClose={() => {
            creation.stop();
            links.reload();
          }}
          onCalendarProblem={creation.reportCalendarProblem}
          onPreparingChange={creation.setIsPreparing}
        />
      ) : null}
    </>
  );
};
