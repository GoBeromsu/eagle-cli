# Eagle CLI

Control Eagle from the command line. `eagle-cli` wraps the Eagle app's local HTTP API through shell-friendly verbs, JSON output, and a consistent option grammar.

```bash
# List all folders
eg folder:list

# Import an image from URL
eg import:url --url https://example.com/photo.png --name "My Photo"

# Search items by keyword
eg item:list --keyword "logo" --ext png --limit 10
```

## Requirements

- Node.js 20+
- [Eagle](https://eagle.cool/) desktop app running (exposes API on `localhost:41595`)

## Install

```bash
npm install -g @beomsukoh/eagle-cli
```

Verify the installation:

```bash
eg app:info
```

This prints JSON with Eagle's version and platform info. If Eagle is not running, the command exits with a connection error.

## Quickstart

List items in the current library:

```bash
eg item:list --limit 10
```

Import an image from a URL:

```bash
eg import:url --url https://example.com/image.png --name "Design Ref" --tag design
```

Create a folder and import into it:

```bash
eg folder:create --name "Project Assets"
eg import:path --path ~/Downloads/mockup.png --name "Mockup" --folderId KFOLDID123
```

List folders in the library:

```bash
eg folder:list
```

Update item tags and rating:

```bash
eg item:update KITEMID123 --tag approved --tag final --star 5
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `EAGLE_BASE_URL` | `http://localhost:41595` | Eagle API base URL |

No API key is required — Eagle's API is local-only.

## Commands

### Application

| Command | Description |
|---|---|
| `eg app:info` | Show Eagle application info (version, platform) |

### Library

| Command | Description |
|---|---|
| `eg library:info` | Show current library info |
| `eg library:switch <path>` | Switch to a different library |
| `eg library:history` | List recently opened libraries |

### Folder

| Command | Description |
|---|---|
| `eg folder:list` | List all folders |
| `eg folder:recent` | List recently used folders |
| `eg folder:create --name <name>` | Create a new folder (`--parent` for nesting) |
| `eg folder:rename --id <id> --name <name>` | Rename a folder |
| `eg folder:update --id <id>` | Update folder properties (`--name`, `--description`, `--color`) |

### Item

| Command | Description |
|---|---|
| `eg item:list` | List items (`--limit`, `--offset`, `--keyword`, `--ext`, `--tag`, `--folder`, `--orderBy`) |
| `eg item:info <id>` | Get item details |
| `eg item:update <id>` | Update item (`--tag`, `--annotation`, `--url`, `--star`) |
| `eg item:thumbnail <id>` | Get item thumbnail path |
| `eg item:palette <id>` | Refresh item color palette |
| `eg item:refresh-thumbnail <id>` | Regenerate item thumbnail |
| `eg item:trash <id>` | Move item to trash |

### Import

| Command | Description |
|---|---|
| `eg import:url --url <url> --name <name>` | Import from URL (`--tag`, `--folderId`, `--annotation`, `--headers`) |
| `eg import:urls --json <array>` | Import multiple items from URLs |
| `eg import:path --path <file> --name <name>` | Import from local file (`--tag`, `--folderId`, `--annotation`) |
| `eg import:paths --json <array>` | Import multiple local files |
| `eg import:bookmark --url <url> --name <name>` | Import bookmark (`--tag`, `--folderId`, `--base64`) |

Run `eg --help` or `eg <command> --help` for full usage.

## Examples

### Organize a design project

```bash
# Create folder structure
eg folder:create --name "UI Design"
eg folder:create --name "Icons" --parent KFOLDID123
eg folder:create --name "Mockups" --parent KFOLDID123

# Import design assets
eg import:url --url https://cdn.example.com/hero.png \
  --name "Hero Image" --tag ui --tag hero --folderId KFOLDID123

eg import:path --path ~/Downloads/icon-set.svg \
  --name "Icon Set" --tag icon --folderId KFOLDCHILD
```

### Batch import images

```bash
eg import:urls --json '[
  {"url": "https://example.com/a.png", "name": "Image A", "tags": ["batch"]},
  {"url": "https://example.com/b.png", "name": "Image B", "tags": ["batch"]}
]'
```

### Search and filter items

```bash
# By keyword
eg item:list --keyword "logo"

# By extension
eg item:list --ext png --limit 20

# By tag
eg item:list --tag reference --tag design

# By folder
eg item:list --folder KFOLDID123 --orderBy CREATEDATE
```

### Rate and annotate items

```bash
# Add star rating
eg item:update KITEMID123 --star 5

# Add annotation
eg item:update KITEMID123 --annotation "Final approved version"

# Update tags
eg item:update KITEMID123 --tag approved --tag v2
```

### Save bookmarks

```bash
eg import:bookmark --url https://dribbble.com/shots/123 \
  --name "Design Inspiration" --tag dribbble --tag inspiration
```

### Rename and color-code folders

```bash
eg folder:rename --id KFOLDID123 --name "2026 References"
eg folder:update --id KFOLDID123 --color red --description "Red = urgent review"
```

### Clean up

```bash
# Move item to trash
eg item:trash KITEMID123

# Refresh thumbnails after edits
eg item:refresh-thumbnail KITEMID123
eg item:palette KITEMID123
```

## Philosophy

`eagle-cli` exposes what the Eagle API provides. It does not add gallery views, smart folder logic, duplicate detection, or asset pipeline workflows. If the Eagle API does not offer a behavior natively, this package does not invent one.

## Development

```bash
pnpm install
pnpm check          # TypeScript + doc validation
pnpm test           # 202 spec tests
pnpm build
pnpm pack:check     # Package integrity
```

## Publishing

```bash
pnpm release:check
npm publish --access public
```

## License

MIT
