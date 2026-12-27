// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkedItems } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import type { ListLinksSectionProps } from "./types.js";

export const ListLinksSection = ({ listId, links, compact, canEdit }: ListLinksSectionProps) => {
  const { t } = useTranslation();
  const { status, items, removeTarget } = links;
  return (
    <section
      data-testid="list-links-section"
      aria-labelledby={compact ? undefined : "list-links-heading"}
      aria-label={compact ? t("lists.links.tab") : undefined}
    >
      <LinkedItems
        status={status}
        items={items}
        mode={canEdit ? "edit" : "view"}
        testIdPrefix="list-links"
        heading={compact ? undefined : { id: "list-links-heading", textId: "lists.links.heading" }}
        emptyTextId="lists.links.empty"
        failedTextId="lists.links.loadFailed"
        retryTextId="lists.links.retry"
        onRetry={links.retry}
        addAction={
          canEdit ? (
            <LinkAction
              testId="list-links-add"
              subject={{ type: "list", id: listId }}
              targetTypes={toLinkTargetTypes("list")}
              familyId={links.familyId}
              linkedIdsByType={links.linkedIdsByType}
              onLinked={links.reload}
            />
          ) : undefined
        }
      />
      {canEdit && removeTarget !== null && (
        <RemoveLinkConfirmation
          target={removeTarget}
          familyId={links.familyId}
          onCancel={links.cancelRemove}
          onRemoved={() => {
            links.cancelRemove();
            links.reload();
          }}
        />
      )}
    </section>
  );
};
