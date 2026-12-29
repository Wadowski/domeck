// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LinkedItems } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import type { RemoveLinkTarget } from "../../../../files/types.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import { toEntityLinkItems } from "../../../../relations/to-entity-link-items.js";
import { toLinkedIdsByType } from "../../../../relations/to-linked-ids-by-type.js";
import type { FileLinksProps } from "./types.js";

export const FileLinks = ({
  links,
  mode,
  fileId,
  familyId,
  onOpenEvent,
  onOpenNote,
  onOpenList,
  onOpenMeal,
}: FileLinksProps) => {
  const { t } = useTranslation();
  const [removeTarget, setRemoveTarget] = useState<RemoveLinkTarget | null>(null);
  const items = toEntityLinkItems(links.links, {
    openEvent: onOpenEvent,
    openNote: onOpenNote,
    openList: onOpenList,
    openMeal: onOpenMeal,
    requestRemove: mode === "edit" && familyId !== undefined ? setRemoveTarget : undefined,
  });
  return (
    <section aria-label={t("files.details.links.label")} data-testid="file-links">
      <LinkedItems
        status={links.status}
        items={items}
        mode={mode}
        testIdPrefix="file-links"
        emptyTextId="files.details.links.empty"
        failedTextId="files.details.links.failed"
        retryTextId="files.folder.retry"
        onRetry={() => void links.refresh()}
        addAction={
          mode === "view" || familyId === undefined ? undefined : (
            <LinkAction
              testId="file-links-add"
              subject={{ type: "file", id: fileId }}
              targetTypes={toLinkTargetTypes("file")}
              familyId={familyId}
              linkedIdsByType={toLinkedIdsByType(links.links)}
              onLinked={() => void links.refreshQuietly()}
            />
          )
        }
      />
      {mode === "view" || removeTarget === null || familyId === undefined ? null : (
        <RemoveLinkConfirmation
          target={removeTarget}
          familyId={familyId}
          onCancel={() => setRemoveTarget(null)}
          onRemoved={() => {
            setRemoveTarget(null);
            void links.refreshQuietly();
          }}
        />
      )}
    </section>
  );
};
