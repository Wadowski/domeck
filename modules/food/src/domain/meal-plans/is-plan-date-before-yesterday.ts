// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isPlanDateBeforeYesterday = (planDate: Date, now: Date): boolean => {
  const startOfYesterday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1);
  return planDate.getTime() < startOfYesterday;
};
