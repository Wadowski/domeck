// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyIdSchema } from "@offgrid/contracts";
import { Card, LinkedItems } from "@offgrid/ui";
import { subscribeEventsChanged } from "../../../../calendar-events/subscribe-events-changed.js";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import { toLinkedIdsByType } from "../../../../relations/to-linked-ids-by-type.js";
import { useEntityLinkItems } from "../../../../relations/use-entity-link-items.js";
import { useSession } from "../../../../session/use-session.js";
import type { MealLinksSectionProps } from "./types.js";

export const MealLinksSection = ({ mealId }: MealLinksSectionProps) => {
  const session = useSession();
  const activeFamilyId = session.status === "signedIn" ? session.activeFamilyId : null;
  const familyId = activeFamilyId === null ? null : familyIdSchema.parse(activeFamilyId);
  const links = useEntityLinkItems(
    "meal",
    mealId,
    familyId ?? undefined,
    "edit",
    subscribeEventsChanged,
  );
  return (
    <Card variant="outlined">
      <section data-testid="meal-links-section" aria-labelledby="meal-links-heading">
        <LinkedItems
          status={links.status}
          items={links.items}
          mode="edit"
          testIdPrefix="meal-links"
          heading={{ id: "meal-links-heading", textId: "food.mealDetails.links.heading" }}
          emptyTextId="food.mealDetails.links.empty"
          failedTextId="food.mealDetails.links.loadFailed"
          retryTextId="food.mealDetails.links.retry"
          onRetry={links.retry}
          addAction={
            <LinkAction
              testId="meal-links-add"
              subject={{ type: "meal", id: mealId }}
              targetTypes={toLinkTargetTypes("meal")}
              familyId={familyId}
              linkedIdsByType={toLinkedIdsByType(links.links)}
              onLinked={links.reload}
            />
          }
        />
        {links.removeTarget !== null && (
          <RemoveLinkConfirmation
            target={links.removeTarget}
            familyId={familyId}
            onCancel={links.cancelRemove}
            onRemoved={() => {
              links.cancelRemove();
              links.reload();
            }}
          />
        )}
      </section>
    </Card>
  );
};
