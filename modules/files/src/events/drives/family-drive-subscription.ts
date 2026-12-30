// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyCreatedV1 } from "@domeck/contracts";
import { requireEventFamilyId } from "@domeck/event-bus";
import type { ModuleDatabase } from "@domeck/db";
import { createFamilyDrive } from "../../application/drives/create-family-drive.js";

export const familyDriveSubscription = (db: ModuleDatabase) => ({
  name: "files-family-drive-from-family-created",
  event: familyCreatedV1,
  runAs: "files",
  handler: (event: {
    readonly familyId: string | null;
    readonly payload: { readonly name: string };
  }) =>
    db.$transaction((tx) =>
      createFamilyDrive(tx, requireEventFamilyId(event.familyId), event.payload.name),
    ),
});
