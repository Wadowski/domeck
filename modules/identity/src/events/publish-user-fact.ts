// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { AnyEventDefinition } from "@domeck/contracts";
import { publish } from "@domeck/event-bus";
import { rawSqlExecutor, type ModuleTransaction } from "@domeck/db";
import { currentTraceId, resolveTraceId } from "@domeck/observability";

export const publishUserFact = async (
  tx: ModuleTransaction,
  definition: AnyEventDefinition,
  userId: string,
  occurredAt: Date,
): Promise<void> => {
  await publish(
    rawSqlExecutor(tx),
    definition,
    {
      id: randomUUID(),
      type: definition.name,
      version: definition.version,
      occurredAt: occurredAt.toISOString(),
      traceId: resolveTraceId(currentTraceId()),
      familyId: null,
      sourceVersion: 1,
      payload: { userId },
    },
    { userId },
  );
};
