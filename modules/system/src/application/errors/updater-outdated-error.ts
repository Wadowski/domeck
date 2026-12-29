// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class UpdaterOutdatedError extends Error {
  constructor() {
    super("The updater does not support release candidates");
    this.name = "UpdaterOutdatedError";
  }
}
