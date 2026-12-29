// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PRERELEASE_STAGE_ORDER } from "./constants.js";

const stageRank = (stage: string | undefined): number => {
  const rank = PRERELEASE_STAGE_ORDER.findIndex((candidate) => candidate === stage);
  return rank === -1 ? PRERELEASE_STAGE_ORDER.length : rank;
};

const versionParts = (version: string): readonly number[] => {
  const [core = "", prerelease] = version.split("-");
  const [major = 0, minor = 0, patch = 0] = core.split(".").map(Number);
  const [stage, iteration = 0] = prerelease?.split(".") ?? [];
  return [major, minor, patch, stageRank(stage), Number(iteration)];
};

export const compareReleaseVersions = (left: string, right: string): number => {
  const rightParts = versionParts(right);
  return (
    versionParts(left)
      .map((part, index) => part - (rightParts[index] ?? 0))
      .find((difference) => difference !== 0) ?? 0
  );
};
