// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@domeck/db";

export const deleteAttemptCounter = async (tx: ModuleTransaction, key: string): Promise<void> => {
  await tx.attemptCounter.deleteMany({ where: { attemptKey: key } });
};
