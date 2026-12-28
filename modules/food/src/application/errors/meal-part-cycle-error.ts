// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPartCycleError extends Error {
  constructor() {
    super("A part already includes this meal, so the meal would include itself.");
    this.name = "MealPartCycleError";
  }
}
