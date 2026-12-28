// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListOwner } from "../../types.js";

export const isSameOwner = (left: ListOwner, right: ListOwner): boolean =>
  left.ownerUserId === right.ownerUserId && left.ownerFamilyId === right.ownerFamilyId;
