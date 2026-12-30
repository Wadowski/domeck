// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isAbsolute } from "node:path";
import { z } from "zod";
import { isHttpOrigin } from "./is-http-origin.js";
import { isIpOrCidr } from "./is-ip-or-cidr.js";
import { parseCommaSeparated } from "./parse-comma-separated.js";
import { portSchema } from "./port-schema.js";
import {
  DEFAULT_FILES_DIRECTORY,
  DEFAULT_FILES_MAX_UPLOAD_BYTES,
  DEFAULT_FILES_TRASH_RETENTION_DAYS,
  DEFAULT_LISTS_TRASH_RETENTION_DAYS,
  DEFAULT_NOTES_TRASH_RETENTION_DAYS,
} from "../constants.js";

export const environmentSchema = z.object({
  DOMECK_HTTP_HOST: z.string().min(1).default("127.0.0.1"),
  DOMECK_HTTP_PORT: portSchema.default(3000),
  DOMECK_DATABASE_HOST: z.string().min(1),
  DOMECK_DATABASE_PORT: portSchema.default(5432),
  DOMECK_DATABASE_NAME: z.string().min(1),
  DOMECK_DATABASE_USER: z
    .string()
    .regex(/^[a-z][a-z0-9_]*$/)
    .default("domeck_app"),
  DOMECK_DATABASE_PASSWORD_FILE: z.string().min(1),
  DOMECK_MAIL_ENCRYPTION_KEY_FILE: z.string().min(1),
  DOMECK_DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  DOMECK_TRUSTED_PROXIES: z
    .string()
    .default("")
    .transform(parseCommaSeparated)
    .pipe(z.array(z.string().refine(isIpOrCidr, "must be an IP address or CIDR range"))),
  DOMECK_CORS_ORIGINS: z
    .string()
    .default("")
    .transform(parseCommaSeparated)
    .pipe(z.array(z.string().refine(isHttpOrigin, "must be an http or https origin with no path"))),
  DOMECK_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(300),
  DOMECK_SIGN_IN_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(10),
  DOMECK_SIGN_UP_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().min(1).default(5),
  DOMECK_OUTBOX_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(7),
  DOMECK_FILES_DIRECTORY: z
    .string()
    .min(1)
    .refine(isAbsolute, "must be an absolute path")
    .default(DEFAULT_FILES_DIRECTORY),
  DOMECK_FILES_MAX_UPLOAD_BYTES: z.coerce
    .number()
    .int()
    .min(1)
    .max(Number.MAX_SAFE_INTEGER)
    .default(DEFAULT_FILES_MAX_UPLOAD_BYTES),
  DOMECK_FILES_TRASH_RETENTION_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(3650)
    .default(DEFAULT_FILES_TRASH_RETENTION_DAYS),
  DOMECK_LISTS_TRASH_RETENTION_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(3650)
    .default(DEFAULT_LISTS_TRASH_RETENTION_DAYS),
  DOMECK_NOTES_TRASH_RETENTION_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(3650)
    .default(DEFAULT_NOTES_TRASH_RETENTION_DAYS),
  DOMECK_VERSION: z
    .string()
    .trim()
    .max(64)
    .regex(/^[0-9A-Za-z.+_-]*$/)
    .default("")
    .transform((value) => (value === "" ? "dev" : value)),
  DOMECK_COMMIT: z
    .string()
    .regex(/^[0-9a-f]{7,40}$/)
    .optional(),
  DOMECK_UPDATER_URL: z
    .string()
    .url()
    .refine((value) => /^https?:\/\//.test(value), "must be an http or https URL")
    .optional(),
  DOMECK_UPDATER_TOKEN_FILE: z.string().min(1).optional(),
  DOMECK_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});
