// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const lockMealLinks = async (tx: ModuleTransaction): Promise<void> => {
  await tx.foodMealLinkLock.update({
    where: { lockKey: "instance" },
    data: { revision: { increment: 1 } },
  });
};
