// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPartArchivedError extends Error {
  constructor() {
    super("A meal added as a part is archived and cannot be added.");
    this.name = "MealPartArchivedError";
  }
}
