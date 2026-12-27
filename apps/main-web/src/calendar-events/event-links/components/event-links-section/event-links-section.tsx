// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkedItems } from "@offgrid/ui";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import { toEventLinkSubject } from "../../to-event-link-subject.js";
import type { EventLinksSectionProps } from "./types.js";

export const EventLinksSection = (props: EventLinksSectionProps) => {
  const { status, items, retry } = props;
  return (
    <section data-testid="event-links-section" aria-labelledby="event-links-heading">
      <LinkedItems
        status={status}
        items={items}
        mode={props.mode}
        testIdPrefix="event-links"
        heading={{ id: "event-links-heading", textId: "calendar.eventDetails.links.heading" }}
        emptyTextId="calendar.eventDetails.links.empty"
        failedTextId="calendar.eventDetails.links.loadFailed"
        retryTextId="calendar.eventDetails.links.retry"
        onRetry={retry}
        addAction={
          props.mode === "edit" ? (
            <LinkAction
              testId="event-links-add"
              subject={toEventLinkSubject(props.linkAction.eventId)}
              targetTypes={toLinkTargetTypes("calendar-event")}
              familyId={props.linkAction.eventFamilyId}
              linkedIdsByType={{
                "calendar-event": props.linkAction.linkedEventIds,
                file: props.linkAction.linkedFileIds,
                note: props.linkAction.linkedNoteIds,
              }}
              onLinked={props.linkAction.onLinked}
              onPick={props.linkAction.onPick}
            />
          ) : undefined
        }
      />
      {props.mode === "edit" && props.removeAction !== null && (
        <RemoveLinkConfirmation {...props.removeAction} />
      )}
    </section>
  );
};
