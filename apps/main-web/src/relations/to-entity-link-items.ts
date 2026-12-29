// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItem } from "@offgrid/ui";
import { toRemoveHandler } from "./to-remove-handler.js";
import type { EntityLinkActions, EntityLinkRecord } from "./types.js";

export const toEntityLinkItems = (
  links: readonly EntityLinkRecord[],
  actions: EntityLinkActions,
): LinkedItem[] =>
  links.flatMap((link): LinkedItem[] => {
    const end = link.end;
    if (end === undefined) {
      return [];
    }
    const onRemove = toRemoveHandler(link, end.title, actions.requestRemove);
    if (end.type === "file") {
      const openFile = actions.openFile;
      return [
        {
          id: link.id,
          entityType: "file",
          isFolder: end.isFolder,
          title: end.title,
          ...(openFile === undefined ? {} : { onActivate: () => openFile(end.driveId, end.id) }),
          onRemove,
        },
      ];
    }
    if (end.type === "note") {
      return [
        {
          id: link.id,
          entityType: "note",
          title: end.title,
          onActivate: () => actions.openNote(end.id),
          onRemove,
        },
      ];
    }
    if (end.type === "list") {
      return [
        {
          id: link.id,
          entityType: "list",
          title: end.title,
          onActivate: () => actions.openList(end.id),
          onRemove,
        },
      ];
    }
    if (end.type === "meal") {
      return [
        {
          id: link.id,
          entityType: "meal",
          title: end.title,
          onActivate: () => actions.openMeal(end.id),
          onRemove,
        },
      ];
    }
    return [
      {
        id: link.id,
        entityType: "calendar-event",
        title: end.title,
        onActivate: () => actions.openEvent(end.id),
        onRemove,
      },
    ];
  });
