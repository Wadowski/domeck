// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPartUnknownError extends Error {
  constructor() {
    super("A meal added as a part does not exist.");
    this.name = "MealPartUnknownError";
  }
}
