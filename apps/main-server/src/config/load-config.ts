// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReadSecretFile, ServerConfig } from "../types.js";
import { readSecretFileUtf8 } from "./read-secret-file-utf8.js";
import { environmentSchema } from "./environment-schema.js";
import { ConfigError } from "./config-error.js";
import { readMailEncryptionKey } from "./read-mail-encryption-key.js";
import { readRequiredSecret } from "./read-required-secret.js";
import { readUpdaterSettings } from "./read-updater-settings.js";

export const loadConfig = (
  env: NodeJS.ProcessEnv = process.env,
  readSecretFile: ReadSecretFile = readSecretFileUtf8,
): ServerConfig => {
  const parsed = environmentSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new ConfigError(`invalid configuration: ${problems}`);
  }
  const values = parsed.data;

  return {
    http: { host: values.DOMECK_HTTP_HOST, port: values.DOMECK_HTTP_PORT },
    database: {
      host: values.DOMECK_DATABASE_HOST,
      port: values.DOMECK_DATABASE_PORT,
      name: values.DOMECK_DATABASE_NAME,
      user: values.DOMECK_DATABASE_USER,
      password: readRequiredSecret(
        "DOMECK_DATABASE_PASSWORD_FILE",
        values.DOMECK_DATABASE_PASSWORD_FILE,
        readSecretFile,
      ),
      poolMax: values.DOMECK_DATABASE_POOL_MAX,
    },
    mail: {
      encryptionKey: readMailEncryptionKey(values.DOMECK_MAIL_ENCRYPTION_KEY_FILE, readSecretFile),
    },
    trustedProxies: values.DOMECK_TRUSTED_PROXIES,
    corsOrigins: values.DOMECK_CORS_ORIGINS,
    rateLimitPerMinute: values.DOMECK_RATE_LIMIT_PER_MINUTE,
    authRateLimits: {
      signInPerMinute: values.DOMECK_SIGN_IN_RATE_LIMIT_PER_MINUTE,
      signUpPerMinute: values.DOMECK_SIGN_UP_RATE_LIMIT_PER_MINUTE,
    },
    outbox: { retentionDays: values.DOMECK_OUTBOX_RETENTION_DAYS },
    files: {
      directory: values.DOMECK_FILES_DIRECTORY,
      maxUploadBytes: values.DOMECK_FILES_MAX_UPLOAD_BYTES,
      trashRetentionDays: values.DOMECK_FILES_TRASH_RETENTION_DAYS,
    },
    lists: { trashRetentionDays: values.DOMECK_LISTS_TRASH_RETENTION_DAYS },
    notes: { trashRetentionDays: values.DOMECK_NOTES_TRASH_RETENTION_DAYS },
    version: {
      version: values.DOMECK_VERSION,
      ...(values.DOMECK_COMMIT === undefined ? {} : { commit: values.DOMECK_COMMIT }),
    },
    updater: readUpdaterSettings(
      values.DOMECK_UPDATER_URL,
      values.DOMECK_UPDATER_TOKEN_FILE,
      readSecretFile,
    ),
    logLevel: values.DOMECK_LOG_LEVEL,
  };
};
