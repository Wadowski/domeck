# @domeck/main-server

Purpose: composition root: wires modules into the single Fastify server process.
Public API: only what `src/index.ts` exports (`startServer`, `loadConfig`); never import from `src/` internals.
Owner: platform team

## Source layout

`src/` keeps only the entry points (`main.ts`, `migrate.ts`, `recover-admin.ts`, `index.ts`) and the single `types.ts` and `constants.ts`. Everything else is grouped into feature folders, with a kind-based subfolder (`errors/`, `headers/`) inside a large feature. Tests sit beside the file they test.

| Folder              | Holds                                                                    |
| ------------------- | ------------------------------------------------------------------------ |
| `config/`           | Reading and validating environment configuration and secrets.            |
| `lifecycle/`        | Creating the runtime, starting the server, shutting down, fatal startup. |
| `module-wiring/`    | Validating module descriptors, per-module context and database, workers. |
| `http/`             | Building the Fastify app: routes, hooks, error handling.                 |
| `http/errors/`      | `ApiError` and the helpers that turn an error into a status and a body.  |
| `http/headers/`     | Header parsing helpers.                                                  |
| `request-identity/` | Turning a bearer token and family header into the request context.       |
| `readiness/`        | The `/api/health/ready` checks.                                          |
| `migrations/`       | Loading expected migrations and running the migrate command.             |
| `recovery/`         | The `recover-admin` command.                                             |

Startup order: `config/` loads the configuration, `lifecycle/` creates the runtime, `module-wiring/` validates and registers modules, `http/` builds the app, and `lifecycle/` starts listening and workers.

## Configuration

Read from the environment and validated with zod at startup. Missing or invalid values fail fast and name the variable.

| Variable                            | Default       | Notes                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DOMECK_HTTP_HOST`                  | `127.0.0.1`   | Bind address.                                                                                                                                                                                                                                                                                                                   |
| `DOMECK_HTTP_PORT`                  | `3000`        | Only port the server exposes                                                                                                                                                                                                                                                                                                    |
| `DOMECK_DATABASE_HOST`              | required      | Postgres host                                                                                                                                                                                                                                                                                                                   |
| `DOMECK_DATABASE_PORT`              | `5432`        |                                                                                                                                                                                                                                                                                                                                 |
| `DOMECK_DATABASE_NAME`              | required      |                                                                                                                                                                                                                                                                                                                                 |
| `DOMECK_DATABASE_USER`              | `domeck_app`  | Runtime login for every module and the event bus. Migrations run as `domeck_migrator` (ADR 0017).                                                                                                                                                                                                                               |
| `DOMECK_DATABASE_PASSWORD_FILE`     | required      | Path to a file holding the password (secrets come from files only)                                                                                                                                                                                                                                                              |
| `DOMECK_DATABASE_POOL_MAX`          | `10`          |                                                                                                                                                                                                                                                                                                                                 |
| `DOMECK_TRUSTED_PROXIES`            | empty         | Comma-separated proxy addresses or subnets whose `X-Forwarded-For` header is trusted for the client IP. Empty trusts no proxy, so behind a proxy every client shares its address for the rate limit                                                                                                                             |
| `DOMECK_RATE_LIMIT_PER_MINUTE`      | `300`         | Per client IP                                                                                                                                                                                                                                                                                                                   |
| `DOMECK_OUTBOX_RETENTION_DAYS`      | `7`           | Days a delivered event stays in the outbox before the prune job removes it. Events are removed only after every subscriber has passed them. Range 1 to 3650                                                                                                                                                                     |
| `DOMECK_FILES_DIRECTORY`            | `/data/files` | Absolute path to the files volume ([ADR 0033](../../docs/adr/0033-file-bytes-on-a-disk-volume.md)). Must exist, be a directory and be writable by the server, or startup fails. Outside Compose, create it first or set this variable                                                                                           |
| `DOMECK_FILES_MAX_UPLOAD_BYTES`     | `53687091200` | Largest accepted upload in bytes (default 50 GiB), enforced by `POST /api/files/drives/:id/files`, which answers 413 above it. Integer from 1 to the largest safe integer                                                                                                                                                       |
| `DOMECK_FILES_TRASH_RETENTION_DAYS` | `30`          | Days a trashed file or folder stays in the trash before the trash purge worker removes it with its versions and bytes. Integer from 1 to 3650                                                                                                                                                                                   |
| `DOMECK_LISTS_TRASH_RETENTION_DAYS` | `30`          | Days a trashed list stays in the trash before the trash purge worker removes it for good. Integer from 1 to 3650                                                                                                                                                                                                                |
| `DOMECK_NOTES_TRASH_RETENTION_DAYS` | `30`          | Days a trashed note stays in the trash before the trash purge worker removes it for good. Integer from 1 to 3650                                                                                                                                                                                                                |
| `DOMECK_VERSION`                    | `dev`         | Release version shown by `GET /api/system/version` and the settings page. Set at build time; empty means `dev`. Letters, digits and `.+_-`, up to 64 characters                                                                                                                                                                 |
| `DOMECK_COMMIT`                     | unset         | Optional commit hash (7 to 40 lowercase hex characters) that `GET /api/system/version` reports. Not shown in the web app                                                                                                                                                                                                        |
| `DOMECK_UPDATER_URL`                | unset         | Base URL of the updater API on the internal network, for example `http://updater:3100`. Must be http or https. Unset with `DOMECK_UPDATER_TOKEN_FILE` unset means no updater: the update routes answer `503 UPDATER_UNAVAILABLE`. Set both or neither ([ADR 0032](../../docs/adr/0032-outbound-update-check-and-image-pull.md)) |
| `DOMECK_UPDATER_TOKEN_FILE`         | unset         | Path to the file holding the bearer token the updater accepts. Required when `DOMECK_UPDATER_URL` is set; an empty file fails startup. The token is never logged or echoed in a response                                                                                                                                        |
| `DOMECK_LOG_LEVEL`                  | `info`        | `debug`, `info`, `warn` or `error`                                                                                                                                                                                                                                                                                              |

## Endpoints

All under `/api`:

- `GET /api/health`: process is up.
- `GET /api/health/ready`: database answers, publisher is running and migrations are applied. Returns 503 with per-check status otherwise.

## Modules

Modules are listed explicitly in `modulesFor` in `src/module-wiring/modules-for.ts`. A module exports a descriptor with `name`, `registerRoutes`, `registerSubscribers` and `workers`. The server validates names and rejects duplicates at startup.
