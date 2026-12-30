// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@domeck/access-control";

export const canShareList = (level: AccessType | null): boolean => level === "manage";
