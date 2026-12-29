// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkPickerPick } from "../../link-picker/types.js";
import { toPendingLinkedIdsByType } from "./to-pending-linked-ids-by-type.js";

const PICKS: LinkPickerPick[] = [
  { targetType: "file", targetId: "f1", familyId: null, label: "Plan.pdf" },
  { targetType: "note", targetId: "n1", familyId: null, label: "Weekly menu" },
  { targetType: "calendar-event", targetId: "e1", familyId: null, label: "Dentist" },
];

describe("toPendingLinkedIdsByType", () => {
  it("returns the ids of the pending picks of the given type only", () => {
    expect([...toPendingLinkedIdsByType(PICKS)["file"]]).toEqual(["f1"]);
    expect([...toPendingLinkedIdsByType(PICKS)["note"]]).toEqual(["n1"]);
    expect([...toPendingLinkedIdsByType(PICKS)["calendar-event"]]).toEqual(["e1"]);
  });
});
