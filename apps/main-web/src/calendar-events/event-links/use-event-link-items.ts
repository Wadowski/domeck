// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkedItemsMode } from "@offgrid/ui";
import { useMemo } from "react";
import { toLinkedIdsByType } from "../../relations/to-linked-ids-by-type.js";
import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import { subscribeEventsChanged } from "../subscribe-events-changed.js";
import type { EventLinkItemsState } from "./types.js";

export const useEventLinkItems = (
  eventId: string | undefined,
  familyId: string | undefined,
  mode: LinkedItemsMode,
): EventLinkItemsState => {
  const state = useEntityLinkItems(
    "calendar-event",
    eventId,
    familyId,
    mode,
    subscribeEventsChanged,
  );
  const linkedIdsByType = useMemo(() => toLinkedIdsByType(state.links), [state.links]);
  return { ...state, linkedIdsByType };
};
