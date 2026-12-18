# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Frontend (Yarn 4 workspaces: `cvat-data`, `cvat-core`, `cvat-canvas`, `cvat-canvas3d`, `cvat-ui`; run from the repo root):

```bash
yarn --immutable                      # install
yarn run start:cvat-ui                # UI dev server; expects the server API on localhost:7000
yarn run build:cvat-ui                # also build:cvat-core, build:cvat-canvas, ...
yarn run lint                         # ESLint for the whole repo
yarn workspace cvat-core run type-check
(cd cvat-ui && ../node_modules/.bin/tsc --noEmit -p .)   # type-check cvat-ui (also covers the cvat-core sources it imports)
```

The docs require Node.js 20. Under Node.js 18, ESLint fails to load its config
(`ERR_REQUIRE_ESM` from `@stylistic/eslint-plugin`); `tsc` still works.

Server (Python 3.12, Django):

```bash
dev/format_python_code.sh                                  # black + isort
python manage.py spectacular --file cvat/schema.yml         # regenerate the REST API schema after API changes
python manage.py test --settings cvat.settings.testing cvat/apps -v 2   # Django unit tests (need the cvat_opa container)
python manage.py test --settings cvat.settings.testing cvat/apps/engine -v 2 -k <pattern>
```

REST API / SDK / CLI tests (`tests/python`, pytest against a real CVAT started in Docker):

```bash
pip install -e ./cvat-sdk -e ./cvat-cli -r ./tests/python/requirements.txt
pytest ./tests/python                                    # starts the containers itself
pytest ./tests/python/rest_api/test_tasks.py -k <name>   # a single test
pytest ./tests/python --rebuild                          # rebuild images after server changes
pytest ./tests/python --start-services | --stop-services
```

The SDK used by these tests is generated from `cvat/schema.yml`: regenerate it after schema
changes with `./cvat-sdk/gen/generate.sh` (requirements: `cvat-sdk/gen/requirements.txt`;
see `site/content/en/docs/api_sdk/sdk/developer-guide.md`).

OPA (IAM) policies: `python cvat/apps/iam/rules/tests/generate_tests.py`, then
`docker compose run --rm -v "$PWD:/mnt/src:ro" -w /mnt/src cvat_opa test -v cvat/apps/*/rules`.

UI e2e tests (Cypress) live in `tests/cypress`; see `site/content/en/docs/contributing/running-tests.md`.

Local dev stack: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build`.
The images contain the source (no source volume mounts), so code changes need `--build`, not just a restart.

## Architecture

- **Server** (`cvat/`): Django + DRF. Most resources (projects, tasks, jobs, annotations, data)
  are in `cvat/apps/engine` (`models.py`, `serializers.py`, `views.py`). Other apps under
  `cvat/apps/` add features (quality control, consensus, webhooks, events, IAM, ...).
  Permissions are decided by OPA: each app has Rego policies in `cvat/apps/<app>/rules/`
  and a permissions module that builds the OPA input.
  Long operations (import, export, backups, auto-annotation) run as RQ jobs; the client
  polls them via `/api/requests`.
- **REST API contract**: `cvat/schema.yml` is generated from the DRF views/serializers and
  is checked in; `cvat-sdk` is generated from it.
- **Frontend layers**: `cvat-core` is the client-side API model (`server-proxy.ts` makes the
  HTTP calls; classes such as `Task`/`Job`/`Project` delegate their methods to
  `*-implementation.ts` through `PluginRegistry`; `server-response-types.ts` types the
  server payloads). `cvat-ui` is React + Redux and reaches cvat-core only through
  `cvat-ui/src/cvat-core-wrapper.ts` (`getCore()` and re-exported types).
  In `cvat-ui/src`: `actions/` (Redux thunks that call cvat-core), `reducers/`
  (state, plus `notifications-reducer.ts`, which maps `*_FAILED` actions to error messages),
  `containers/` (connect components to the store), `components/` (presentational).
  `cvat-canvas` / `cvat-canvas3d` render the 2D / 3D annotation canvas, and `cvat-data`
  decodes media chunks.
- **Test assets**: `tests/python/shared/assets/*.json` are dumps of the test DB's API
  responses that tests compare against. When an API response changes, update them
  (`tests/python/shared/utils/dump_objects.py`, see `tests/python/README.md`).
  The DB itself is restored from `shared/assets/cvat_db/` and reset between tests by
  fixtures such as `restore_db_per_function`.

## Changelog

User-visible changes need a fragment in `changelog.d/` (scriv; categories: Added, Changed,
Deprecated, Removed, Fixed, Security), e.g. `changelog.d/<YYYYMMDD>_<HHMMSS>_<topic>.md`,
linking the PR.
