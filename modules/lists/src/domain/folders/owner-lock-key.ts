// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListOwner } from "../../types.js";

export const ownerLockKey = (owner: ListOwner): string =>
  owner.ownerFamilyId === null ? `user:${owner.ownerUserId}` : `family:${owner.ownerFamilyId}`;
