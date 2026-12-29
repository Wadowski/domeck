// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItemsMode } from "@offgrid/ui";
import { useMemo } from "react";
import { toLinkedIdsByType } from "../../relations/to-linked-ids-by-type.js";
import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import type { Drive } from "../../files/types.js";
import { subscribeNotesChanged } from "../subscribe-notes-changed.js";
import type { NoteLinkItemsState } from "./types.js";

export const useNoteLinkItems = (
  noteId: string,
  familyId: Drive["familyId"],
  mode: LinkedItemsMode,
): NoteLinkItemsState => {
  const state = useEntityLinkItems(
    "note",
    noteId,
    familyId ?? undefined,
    mode,
    subscribeNotesChanged,
  );
  const linkedIdsByType = useMemo(() => toLinkedIdsByType(state.links), [state.links]);
  return { ...state, linkedIdsByType };
};
