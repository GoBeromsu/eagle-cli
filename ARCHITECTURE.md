# Architecture

## System Map

```
CLI (src/cli.ts)
  → CommandRegistry → CommandModule.parse() → CommandModule.execute()
    → EaglePort (application boundary)
      → HttpEagleAdapter (HTTP client)
        → Eagle App (localhost:41595)
```

## Layers

1. **CLI entry** (`cli.ts` + `compositionRoot.ts`): wires dependencies, dispatches
2. **Commands** (`commands/`): parse argv, validate, build typed input, call port
3. **Application** (`application/`): port interfaces, types, errors
4. **Adapters** (`adapters/`): HTTP implementation of EaglePort
5. **Infrastructure** (`infrastructure/`): HttpClient abstraction

## Key Design Decisions

- **Local-only API**: Eagle runs on localhost:41595, no authentication needed
- **Uniform response shape**: All Eagle responses are `{ status: "success", data: ... }` — adapter unwraps automatically
- **ConnectionError**: Dedicated error type (exit code 6) for when Eagle app is not running
- **No runtime dependencies**: Only devDependencies (TypeScript, tsx, vitest)
- **Same architecture as zotero-cli and devonthink-cli**: CommandModule pattern, port/adapter, error hierarchy

## Commands (21)

| Category | Count | Commands |
|----------|-------|----------|
| Application | 1 | app:info |
| Library | 3 | library:info, library:switch, library:history |
| Folder | 5 | folder:list, folder:recent, folder:create, folder:rename, folder:update |
| Item | 7 | item:list, item:info, item:update, item:thumbnail, item:palette, item:refresh-thumbnail, item:trash |
| Import | 5 | import:url, import:urls, import:path, import:paths, import:bookmark |
