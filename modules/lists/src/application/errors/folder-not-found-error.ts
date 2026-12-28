// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class FolderNotFoundError extends Error {
  constructor() {
    super("The list folder was not found.");
    this.name = "FolderNotFoundError";
  }
}
