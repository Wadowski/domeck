// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarModule } from "@domeck/calendar";
import { createNotificationsModule } from "@domeck/notifications";
import { relationsModule } from "@domeck/relations";
import { createSystemModule } from "@domeck/system";
import { familyModule } from "@domeck/family";
import { foodModule } from "@domeck/food";
import { createFilesModule } from "@domeck/files";
import { createIdentityModule } from "@domeck/identity";
import { createListsModule } from "@domeck/lists";
import { createNotesModule } from "@domeck/notes";
import type { ModuleDescriptor, ServerConfig } from "../types.js";
import { createListCalendarPorts } from "./cross-module-api/create-list-calendar-ports.js";

export const modulesFor = (config: ServerConfig): readonly ModuleDescriptor[] => [
  familyModule,
  foodModule,
  calendarModule,
  createIdentityModule({
    mailEncryptionKey: config.mail.encryptionKey,
    authRateLimits: config.authRateLimits,
  }),
  createListsModule({
    trashRetentionDays: config.lists.trashRetentionDays,
    calendarPorts: createListCalendarPorts,
  }),
  createNotesModule({ trashRetentionDays: config.notes.trashRetentionDays }),
  createNotificationsModule(),
  relationsModule,
  createFilesModule({
    directory: config.files.directory,
    maxUploadBytes: config.files.maxUploadBytes,
    trashRetentionDays: config.files.trashRetentionDays,
  }),
  createSystemModule({ ...config.version, updater: config.updater }),
];
