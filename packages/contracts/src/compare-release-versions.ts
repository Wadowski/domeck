// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { releaseVersionParts } from "./release-version-parts.js";

export const compareReleaseVersions = (left: string, right: string): number => {
  const rightParts = releaseVersionParts(right);
  return (
    releaseVersionParts(left)
      .map((part, index) => part - (rightParts[index] ?? 0))
      .find((difference) => difference !== 0) ?? 0
  );
};
