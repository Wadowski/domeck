// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteMentionAddedV1 } from "@domeck/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { publishOwnedEvent } from "@domeck/event-bus";
import type { NoteOwner } from "../../types.js";

export const publishNoteMentionAdded = (
  tx: ModuleTransaction,
  owner: NoteOwner,
  sourceVersion: number,
  mention: {
    readonly noteId: string;
    readonly mentionedUserId: string;
    readonly mentionedByUserId: string;
    readonly mentionedByDisplayName: string;
  },
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    noteMentionAddedV1,
    {
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
      sourceVersion,
    },
    mention,
  );
