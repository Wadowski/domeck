// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { releaseStageRank } from "./release-stage-rank.js";

export const releaseVersionParts = (version: string): readonly number[] => {
  const [core = "", prerelease] = version.split("-");
  const [major = 0, minor = 0, patch = 0] = core.split(".").map(Number);
  const [stage, iteration = 0] = prerelease?.split(".") ?? [];
  return [major, minor, patch, releaseStageRank(stage), Number(iteration)];
};
