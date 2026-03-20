# AGENTS

Short map for humans and coding agents.

## What This Repo Is

`eagle-cli` is a pure CLI wrapper over the Eagle app's local HTTP API (http://localhost:41595).

- Expose Eagle API operations as CLI commands.
- The Eagle desktop app must be running for the CLI to work.
- Zero runtime dependencies; only Node.js built-in `fetch` is used.

## Read Order

1. [AGENTS.md](AGENTS.md) (this file)
2. `src/compositionRoot.ts` — wiring overview
3. `src/commands/` — individual commands
4. `src/adapters/http/HttpEagleAdapter.ts` — API integration

## Folder Guide

- `src/application/` — types, errors, port interfaces
- `src/commands/` — command modules, registry, helpers
- `src/adapters/` — HTTP adapter, console output
- `src/infrastructure/` — HTTP client abstraction
- `src/utils/` — argument parser
- `scripts/` — build script
- `test/` — tests

## Architecture

Follows the same hexagonal/ports-and-adapters pattern as zotero-cli:

- **Ports** (`src/application/ports.ts`): `EaglePort` interface defines all Eagle API operations
- **Adapters** (`src/adapters/`): `HttpEagleAdapter` implements `EaglePort` via HTTP
- **Commands** (`src/commands/`): Each command parses args, calls a port method, renders JSON output
- **Composition Root** (`src/compositionRoot.ts`): Wires adapters to ports, registers all commands

## Command Naming Convention

Commands use `category:action` format:
- `app:info`, `library:info`, `library:switch`, `library:history`
- `folder:list`, `folder:recent`, `folder:create`, `folder:rename`, `folder:update`
- `item:list`, `item:info`, `item:update`, `item:thumbnail`, `item:palette`, `item:refresh-thumbnail`, `item:trash`
- `import:url`, `import:urls`, `import:path`, `import:paths`, `import:bookmark`

## API Documentation

- [docs/api/eagle-api-reference.md](docs/api/eagle-api-reference.md) — Complete Eagle API reference

## Required Verification

Before release:

```bash
pnpm check
pnpm test
pnpm build
pnpm pack:check
```
