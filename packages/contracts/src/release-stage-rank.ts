// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PRERELEASE_STAGE_ORDER } from "./constants.js";

export const releaseStageRank = (stage: string | undefined): number => {
  const rank = PRERELEASE_STAGE_ORDER.findIndex((candidate) => candidate === stage);
  return rank === -1 ? PRERELEASE_STAGE_ORDER.length : rank;
};
