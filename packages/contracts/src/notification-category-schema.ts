// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

const NOTIFICATION_CATEGORIES = [
  "calendar",
  "meals",
  "account-security",
  "notes",
  "lists",
] as const;

export const notificationCategorySchema = z.enum(NOTIFICATION_CATEGORIES);
