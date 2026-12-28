// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { shiftDateKey } from "../shift-date-key.js";
import type { EventDayWord } from "./types.js";

export const eventDayOf = (dateKey: string, todayKey: string): EventDayWord => {
  if (dateKey === todayKey) {
    return "today";
  }
  if (dateKey === shiftDateKey(todayKey, 1)) {
    return "tomorrow";
  }
  if (dateKey === shiftDateKey(todayKey, -1)) {
    return "yesterday";
  }
  return "date";
};
