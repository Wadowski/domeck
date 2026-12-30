// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReadSecretFile, UpdaterConfig } from "../types.js";
import { MILLISECONDS_PER_SECOND } from "../constants.js";
import { parseNightlyTime } from "../schedule/parse-nightly-time.js";
import { ConfigError } from "./config-error.js";
import { readRequiredSecret } from "./read-required-secret.js";
import { readSecretFileUtf8 } from "./read-secret-file-utf8.js";
import { updaterEnvironmentSchema } from "./updater-config-schema.js";

export const loadUpdaterConfig = (
  env: NodeJS.ProcessEnv = process.env,
  readSecretFile: ReadSecretFile = readSecretFileUtf8,
): UpdaterConfig => {
  const parsed = updaterEnvironmentSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new ConfigError(`invalid configuration: ${problems}`);
  }
  const values = parsed.data;
  return {
    database: {
      host: values.DOMECK_UPDATER_DATABASE_HOST,
      port: values.DOMECK_UPDATER_DATABASE_PORT,
      database: values.DOMECK_UPDATER_DATABASE_NAME,
      user: values.DOMECK_UPDATER_DATABASE_USER,
      password: readRequiredSecret(
        "DOMECK_UPDATER_MIGRATOR_PASSWORD_FILE",
        values.DOMECK_UPDATER_MIGRATOR_PASSWORD_FILE,
        readSecretFile,
      ),
    },
    secretsDirectory: values.DOMECK_UPDATER_SECRETS_DIRECTORY,
    backupRoot: values.DOMECK_UPDATER_BACKUP_ROOT,
    backupRetention: values.DOMECK_UPDATER_BACKUP_RETENTION,
    healthUrl: values.DOMECK_UPDATER_HEALTH_URL,
    webHealthUrl: values.DOMECK_UPDATER_WEB_HEALTH_URL,
    healthTimeoutMilliseconds:
      values.DOMECK_UPDATER_HEALTH_TIMEOUT_SECONDS * MILLISECONDS_PER_SECOND,
    statusFile: values.DOMECK_UPDATER_STATUS_FILE,
    httpHost: values.DOMECK_UPDATER_HTTP_HOST,
    httpPort: values.DOMECK_UPDATER_HTTP_PORT,
    apiToken: readRequiredSecret(
      "DOMECK_UPDATER_TOKEN_FILE",
      values.DOMECK_UPDATER_TOKEN_FILE,
      readSecretFile,
    ),
    releaseRepository: values.DOMECK_UPDATER_RELEASE_REPOSITORY,
    releaseApiBaseUrl: values.DOMECK_UPDATER_RELEASE_API_BASE_URL,
    imageRegistry: values.DOMECK_UPDATER_IMAGE_REGISTRY ?? null,
    dockerSocket: values.DOMECK_UPDATER_DOCKER_SOCKET,
    composeProject: values.DOMECK_UPDATER_COMPOSE_PROJECT,
    serverUrl: values.DOMECK_UPDATER_SERVER_URL,
    nightlyTime: parseNightlyTime(values.DOMECK_UPDATER_NIGHTLY_TIME),
  };
};
