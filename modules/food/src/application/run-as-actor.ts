// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext } from "@domeck/db";
import type { ModuleDatabase, ModuleTransaction } from "@domeck/db";

export const runAsActor = <Value>(
  db: ModuleDatabase,
  actorUserId: string,
  run: (tx: ModuleTransaction) => Promise<Value>,
  options: { readonly timeout?: number } = {},
): Promise<Value> =>
  db.$transaction(
    async (tx) => {
      await withUserContext(tx, actorUserId);
      return run(tx);
    },
    options.timeout === undefined ? undefined : { timeout: options.timeout },
  );
