# Eagle API Reference

> **Base URL:** `http://localhost:41595`
>
> **Minimum Version:** Eagle 1.11 Build21 (2020/06/17)
>
> **Response Format:** JSON
>
> **Note:** Eagle must be running locally for the API to be accessible. All responses follow the shape `{ "status": "success", "data": ... }`.

---

## Table of Contents

- [Application](#application)
  - [GET /api/application/info](#get-apiapplicationinfo)
- [Library](#library)
  - [GET /api/library/info](#get-apilibraryinfo)
  - [POST /api/library/switch](#post-apilibraryswitch)
  - [GET /api/library/history](#get-apilibraryhistory)
- [Folder](#folder)
  - [GET /api/folder/list](#get-apifolderlist)
  - [GET /api/folder/listRecent](#get-apifolderlistrecent)
  - [POST /api/folder/create](#post-apifoldercreate)
  - [POST /api/folder/rename](#post-apifolderrename)
  - [POST /api/folder/update](#post-apifolderupdate)
- [Item](#item)
  - [GET /api/item/list](#get-apiitemlist)
  - [GET /api/item/info](#get-apiiteminfo)
  - [POST /api/item/update](#post-apiitemupdate)
  - [GET /api/item/thumbnail](#get-apiitemthumbnail)
  - [POST /api/item/refreshPalette](#post-apiitemrefreshpalette)
  - [POST /api/item/refreshThumbnail](#post-apiitemrefreshthumbnail)
  - [POST /api/item/moveToTrash](#post-apiitemmovetotrash)
  - [POST /api/item/addFromURL](#post-apiitemaddfromurl)
  - [POST /api/item/addFromURLs](#post-apiitemaddfromurls)
  - [POST /api/item/addFromPath](#post-apiitemaddfrompath)
  - [POST /api/item/addFromPaths](#post-apiitemaddfrompaths)
  - [POST /api/item/addBookmark](#post-apiitemaddbookmark)

---

## Application

### GET /api/application/info

Retrieve detailed information about the currently running Eagle application.

**Parameters:** None

**Response:**

```json
{
  "status": "success",
  "data": {
    "version": "1.11.0",
    "prereleaseVersion": null,
    "buildVersion": "20200612",
    "execPath": "/Applications/Eagle.app",
    "platform": "darwin"
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `version` | string | Application version (e.g. `"1.11.0"`) |
| `prereleaseVersion` | string \| null | Prerelease tag, if applicable |
| `buildVersion` | string | Build identifier / date (e.g. `"20200612"`) |
| `execPath` | string | Full path to the Eagle executable |
| `platform` | string | Operating system (`"darwin"`, `"win32"`) |

**Example:**

```bash
curl http://localhost:41595/api/application/info
```

---

## Library

### GET /api/library/info

Obtain comprehensive metadata about the current library, including folders, smart folders, tag groups, and quick access items.

**Parameters:** None

**Response:**

```json
{
  "status": "success",
  "data": {
    "folders": [],
    "smartFolders": [],
    "quickAccess": [],
    "tagsGroups": [],
    "modificationTime": 1591687830949,
    "applicationVersion": "1.11.0"
  }
}
```

#### Folder Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique folder identifier |
| `name` | string | Folder name |
| `description` | string | Optional description |
| `children` | Folder[] | Nested sub-folders |
| `modificationTime` | number | Last modification timestamp (ms) |
| `tags` | string[] | Associated tags |
| `iconColor` | string | Display color |
| `password` | string | Encoded password |
| `passwordTips` | string | Password hint |
| `coverId` | string | Cover image identifier |
| `orderBy` | string | Sort method: `"MANUAL"`, `"NAME"`, `"FILESIZE"` |
| `sortIncrease` | boolean | Sort direction (true = ascending) |

#### SmartFolder Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `icon` | string | Icon type |
| `name` | string | Smart folder name |
| `description` | string | Optional description |
| `modificationTime` | number | Last modification timestamp (ms) |
| `conditions` | object[] | Filter rules |
| `orderBy` | string | Sort method |
| `sortIncrease` | boolean | Sort direction |

#### TagGroup Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `name` | string | Group name |
| `tags` | string[] | Tags in this group |
| `color` | string | Optional group color |

#### QuickAccessItem Object

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Item type (e.g. `"smartFolder"`) |
| `id` | string | Referenced item identifier |

**Example:**

```bash
curl http://localhost:41595/api/library/info
```

---

### POST /api/library/switch

Switch the currently open library to a different one by providing its file path.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `libraryPath` | string | Yes | Absolute path to the `.library` file |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/library/switch \
  -H "Content-Type: application/json" \
  -d '{"libraryPath": "/Users/augus/Pictures/Design.library"}'
```

---

### GET /api/library/history

Retrieve a list of recently opened library paths.

**Parameters:** None

**Response:**

```json
{
  "status": "success",
  "data": [
    "/Users/augus/Google Drive/Design fields.library",
    "/Users/augus/Google Drive/Office Style.library",
    "/Users/augus/Google Drive/Design Assets.library"
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `data` | string[] | Array of absolute paths to recently opened libraries |

**Example:**

```bash
curl http://localhost:41595/api/library/history
```

---

## Folder

### GET /api/folder/list

Retrieve the complete list of folders in the current library.

**Parameters:** None

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "KAY6NTU6UYI5Q",
      "name": "My Folder",
      "description": "",
      "children": [],
      "modificationTime": 1591687830949,
      "tags": [],
      "imageCount": 10,
      "descendantImageCount": 25,
      "pinyin": "myfolder",
      "extendTags": []
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique folder identifier |
| `name` | string | Folder name |
| `description` | string | Optional description |
| `children` | Folder[] | Nested sub-folders |
| `modificationTime` | number | Unix timestamp of last update (ms) |
| `tags` | string[] | Associated tags |
| `imageCount` | number | Number of images directly in the folder |
| `descendantImageCount` | number | Total images including sub-folders |
| `pinyin` | string | Phonetic representation (for Chinese text sorting) |
| `extendTags` | string[] | Extended metadata labels |

**Example:**

```bash
curl http://localhost:41595/api/folder/list
```

---

### GET /api/folder/listRecent

Retrieve recently accessed folders.

**Parameters:** None

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "KAY6NTU6UYI5Q",
      "name": "Recent Folder",
      "description": "",
      "children": [],
      "modificationTime": 1591687830949,
      "tags": [],
      "password": "",
      "passwordTips": "",
      "images": [],
      "isExpand": true,
      "newFolderName": "",
      "imagesMappings": {},
      "imageCount": 10,
      "descendantImageCount": 25,
      "pinyin": "recentfolder",
      "extendTags": []
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique folder identifier |
| `name` | string | Folder display name |
| `description` | string | Optional description |
| `children` | Folder[] | Nested sub-folders |
| `modificationTime` | number | Last update timestamp (ms) |
| `tags` | string[] | Associated tags |
| `password` | string | Encoded password |
| `passwordTips` | string | Password hint |
| `images` | object[] | Images in the folder |
| `isExpand` | boolean | Current expansion state |
| `newFolderName` | string | New folder name (if renamed) |
| `imagesMappings` | object | Image relationship mappings |
| `imageCount` | number | Direct image count |
| `descendantImageCount` | number | Total images including sub-folders |
| `pinyin` | string | Phonetic representation |
| `extendTags` | string[] | Extended metadata labels |

**Example:**

```bash
curl http://localhost:41595/api/folder/listRecent
```

---

### POST /api/folder/create

Create a new folder. The folder is placed at the bottom of the folder list.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `folderName` | string | Yes | Name for the new folder |
| `parent` | string | No | Parent folder ID (omit for root-level) |

**Response:**

```json
{
  "status": "success",
  "data": {
    "id": "KBHOIWCUO6U9I",
    "name": "The Folder Name",
    "images": [],
    "folders": [],
    "modificationTime": 1591687830949,
    "imagesMappings": {},
    "tags": [],
    "children": [],
    "isExpand": true
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/folder/create \
  -H "Content-Type: application/json" \
  -d '{"folderName": "My New Folder"}'
```

With a parent folder:

```bash
curl -X POST http://localhost:41595/api/folder/create \
  -H "Content-Type: application/json" \
  -d '{"folderName": "Sub Folder", "parent": "KAY6NTU6UYI5Q"}'
```

---

### POST /api/folder/rename

Rename a specified folder.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `folderId` | string | Yes | The folder's ID |
| `newName` | string | Yes | The new name for the folder |

**Response:**

```json
{
  "status": "success",
  "data": {
    "id": "KBHOIWCUO6U9I",
    "name": "New Folder Name",
    "images": [],
    "folders": [],
    "modificationTime": 1591687830949,
    "imagesMappings": {},
    "tags": [],
    "children": [],
    "isExpand": true,
    "size": 0,
    "vstype": "folder",
    "styles": {},
    "isVisible": true,
    "newFolderName": "",
    "editable": false,
    "pinyin": "newfoldername"
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/folder/rename \
  -H "Content-Type: application/json" \
  -d '{"folderId": "KBHOIWCUO6U9I", "newName": "New Folder Name"}'
```

---

### POST /api/folder/update

Update a folder's properties (name, description, color).

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `folderId` | string | Yes | Folder identifier |
| `newName` | string | No | Updated folder name |
| `newDescription` | string | No | Updated folder description |
| `newColor` | string | No | Folder color. One of: `"red"`, `"orange"`, `"green"`, `"yellow"`, `"aqua"`, `"blue"`, `"purple"`, `"pink"` |

**Response:**

```json
{
  "status": "success",
  "data": {
    "id": "KBHOIWCUO6U9I",
    "name": "Updated Name",
    "description": "Updated description",
    "images": [],
    "folders": [],
    "modificationTime": 1591687830949,
    "imagesMappings": {},
    "tags": [],
    "children": [],
    "isExpand": true,
    "size": 0,
    "vstype": "folder",
    "styles": {},
    "isVisible": true,
    "editable": true
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/folder/update \
  -H "Content-Type: application/json" \
  -d '{
    "folderId": "KBHOIWCUO6U9I",
    "newName": "Renamed Folder",
    "newDescription": "A description",
    "newColor": "blue"
  }'
```

---

## Item

### GET /api/item/list

List items in the library with optional filtering and pagination.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | integer | No | Number of items to return. Default: `200` |
| `offset` | integer | No | Pagination offset. Starts at `0` |
| `orderBy` | string | No | Sort field. Values: `CREATEDATE`, `FILESIZE`, `NAME`, `RESOLUTION`. Prefix with `-` for descending (e.g. `-FILESIZE`) |
| `keyword` | string | No | Filter by text search |
| `ext` | string | No | Filter by file extension (e.g. `jpg`, `png`, `svg`) |
| `tags` | string | No | Filter by tags, comma-separated (e.g. `Design,Poster`) |
| `folders` | string | No | Filter by folder IDs, comma-separated (e.g. `KAY6NTU6UYI5Q,KBJ8Z60O88VMG`) |

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "KBHG6KA0Y5S9W",
      "name": "illustration",
      "size": 1234567,
      "ext": "jpg",
      "tags": ["design", "illustration"],
      "folders": ["KAY6NTU6UYI5Q"],
      "isDeleted": false,
      "url": "https://example.com/image.jpg",
      "annotation": "A sample illustration",
      "modificationTime": 1591687830949,
      "height": 1080,
      "width": 1920,
      "lastModified": 1591687830949,
      "palettes": [
        {
          "color": [255, 200, 150],
          "ratio": 0.35
        }
      ]
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique item identifier |
| `name` | string | Item display name |
| `size` | number | File size in bytes |
| `ext` | string | File extension |
| `tags` | string[] | Associated tags |
| `folders` | string[] | IDs of folders containing the item |
| `isDeleted` | boolean | Whether the item is in trash |
| `url` | string | Source URL |
| `annotation` | string | User notes/comments |
| `modificationTime` | number | Modification timestamp (ms) |
| `height` | number | Image height in pixels |
| `width` | number | Image width in pixels |
| `lastModified` | number | Last modification timestamp (ms) |
| `palettes` | object[] | Color palette data (RGB + ratio) |

**Example:**

```bash
curl "http://localhost:41595/api/item/list?orderBy=-RESOLUTION&limit=10&ext=svg&tags=test,test2"
```

---

### GET /api/item/info

Retrieve detailed metadata for a single item.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | The item's unique identifier |

**Response:**

```json
{
  "status": "success",
  "data": {
    "id": "KBHG6KA0Y5S9W",
    "name": "My Image",
    "size": 1234567,
    "ext": "jpg",
    "tags": ["design"],
    "folders": ["KAY6NTU6UYI5Q"],
    "isDeleted": false,
    "url": "https://example.com/image.jpg",
    "annotation": "Notes about this image",
    "modificationTime": 1591687830949,
    "width": 1920,
    "height": 1080,
    "noThumbnail": false,
    "lastModified": 1591687830949,
    "palettes": [
      {
        "color": [255, 200, 150],
        "ratio": 0.35
      }
    ]
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique item identifier |
| `name` | string | Item name |
| `size` | number | File size in bytes |
| `ext` | string | File extension |
| `tags` | string[] | Associated tags |
| `folders` | string[] | Containing folder IDs |
| `isDeleted` | boolean | Whether the item is in trash |
| `url` | string | Source URL |
| `annotation` | string | User notes/comments |
| `modificationTime` | number | Modification timestamp (ms) |
| `width` | number | Image width in pixels |
| `height` | number | Image height in pixels |
| `noThumbnail` | boolean | Whether thumbnail generation was skipped |
| `lastModified` | number | Last modification timestamp (ms) |
| `palettes` | object[] | Color palette data with `color` (RGB array) and `ratio` (percentage) |

**Example:**

```bash
curl "http://localhost:41595/api/item/info?id=KBHG6KA0Y5S9W"
```

---

### POST /api/item/update

Update an item's metadata (tags, annotation, URL, star rating).

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | Item identifier |
| `tags` | string[] | No | Updated tags |
| `annotation` | string | No | Updated annotation/notes |
| `url` | string | No | Updated source URL |
| `star` | number | No | Star rating value (0-5) |

**Response:**

```json
{
  "status": "success",
  "data": {
    "id": "KBHG6KA0Y5S9W",
    "name": "My Image",
    "size": 1234567,
    "ext": "jpg",
    "tags": ["updated-tag"],
    "folders": ["KAY6NTU6UYI5Q"],
    "isDeleted": false,
    "url": "https://example.com/image.jpg",
    "annotation": "Updated notes",
    "modificationTime": 1591687830949,
    "width": 1920,
    "height": 1080,
    "noThumbnail": false,
    "lastModified": 1591687830949,
    "star": 3,
    "palettes": [
      {
        "color": [255, 200, 150],
        "ratio": 0.35
      }
    ]
  }
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/update \
  -H "Content-Type: application/json" \
  -d '{
    "id": "KBHG6KA0Y5S9W",
    "tags": ["design", "updated"],
    "annotation": "OCR text results",
    "star": 4
  }'
```

---

### GET /api/item/thumbnail

Get the file path of an item's thumbnail image.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | The item's unique identifier |

**Response:**

```json
{
  "status": "success",
  "data": "/Users/augus/Pictures/test.library/images/KBKE04XSTXR7I.info/thumbnail.jpg"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `data` | string | Absolute file path to the thumbnail image |

> **Tip:** For batch operations, construct the path yourself using the pattern: `{libraryPath}/images/{itemId}.info/{filename}`

**Example:**

```bash
curl "http://localhost:41595/api/item/thumbnail?id=KBHG6KA0Y5S9W"
```

---

### POST /api/item/refreshPalette

Re-analyze the color palette of an item. Useful when the original file has been modified.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | The item's unique identifier |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/refreshPalette \
  -H "Content-Type: application/json" \
  -d '{"id": "KBKE02W8V0YWD"}'
```

---

### POST /api/item/refreshThumbnail

Regenerate an item's thumbnail and re-run color analysis. Useful when the original file has been modified.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | The item's unique identifier |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/refreshThumbnail \
  -H "Content-Type: application/json" \
  -d '{"id": "KBKE02W8V0YWD"}'
```

---

### POST /api/item/moveToTrash

Move an item to the trash.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `itemIds` | string[] | Yes | Array of item IDs to move to trash |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/moveToTrash \
  -H "Content-Type: application/json" \
  -d '{"itemIds": ["KBHG6KA0Y5S9W", "KBKE02W8V0YWD"]}'
```

---

### POST /api/item/addFromURL

Save an image from a URL to Eagle. For batch operations, use `/api/item/addFromURLs` instead.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | Image source URL. Supports `http`, `https`, and `base64` |
| `name` | string | Yes | Display name for the image |
| `website` | string | No | Source webpage URL |
| `tags` | string[] | No | Tags to assign |
| `star` | number | No | Star rating |
| `annotation` | string | No | Notes/comments |
| `modificationTime` | number | No | Timestamp (ms) to influence sorting order |
| `folderId` | string | No | Destination folder ID |
| `headers` | object | No | Custom HTTP headers for downloading (e.g. to bypass restrictions) |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/addFromURL \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/image.jpg",
    "name": "Example Image",
    "website": "https://example.com",
    "tags": ["download", "example"],
    "star": 3,
    "annotation": "Downloaded from example site",
    "folderId": "KAY6NTU6UYI5Q",
    "headers": {
      "referer": "https://example.com"
    }
  }'
```

---

### POST /api/item/addFromURLs

Save multiple images from URLs to Eagle in a single request.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `items` | object[] | Yes | Array of item objects (see below) |
| `folderId` | string | No | Destination folder ID for all items |

**Item Object:**

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `url` | string | Yes | Image source URL. Supports `http`, `https`, `base64` |
| `name` | string | Yes | Display name |
| `website` | string | No | Source webpage URL |
| `annotation` | string | No | Notes/comments |
| `tags` | string[] | No | Tags to assign |
| `modificationTime` | number | No | Timestamp (ms) to influence sorting |
| `headers` | object | No | Custom HTTP headers for downloading |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/addFromURLs \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "url": "https://example.com/image1.jpg",
        "name": "Image 1",
        "tags": ["batch"],
        "annotation": "First image"
      },
      {
        "url": "https://example.com/image2.jpg",
        "name": "Image 2",
        "tags": ["batch"],
        "annotation": "Second image"
      }
    ],
    "folderId": "KAY6NTU6UYI5Q"
  }'
```

---

### POST /api/item/addFromPath

Add a local file to Eagle. For batch operations, use `/api/item/addFromPaths` instead.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | Absolute path to the local file |
| `name` | string | Yes | Display name for the item |
| `website` | string | No | Source URL of the image |
| `annotation` | string | No | Notes/comments |
| `tags` | string[] | No | Tags to assign |
| `folderId` | string | No | Destination folder ID |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/addFromPath \
  -H "Content-Type: application/json" \
  -d '{
    "path": "/Users/augus/Downloads/image.jpg",
    "name": "Local Image",
    "website": "https://example.com",
    "tags": ["local", "import"],
    "annotation": "Imported from local disk",
    "folderId": "KAY6NTU6UYI5Q"
  }'
```

---

### POST /api/item/addFromPaths

Add multiple local files to Eagle in a single request.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `items` | object[] | Yes | Array of item objects (see below) |
| `folderId` | string | No | Destination folder ID for all items |

**Item Object:**

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `path` | string | Yes | Absolute path to the local file |
| `name` | string | Yes | Display name |
| `website` | string | No | Source URL |
| `annotation` | string | No | Notes/comments |
| `tags` | string[] | No | Tags to assign |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/addFromPaths \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "path": "/Users/augus/Downloads/image1.jpg",
        "name": "Image 1",
        "tags": ["batch"]
      },
      {
        "path": "/Users/augus/Downloads/image2.png",
        "name": "Image 2",
        "tags": ["batch"]
      }
    ],
    "folderId": "KAY6NTU6UYI5Q"
  }'
```

---

### POST /api/item/addBookmark

Save a URL as a bookmark in Eagle.

**Request Body (JSON):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | The URL to bookmark. Supports `http`, `https`, `base64` |
| `name` | string | Yes | Display name for the bookmark |
| `base64` | string | No | Thumbnail image in base64 format (include data URI prefix, e.g. `data:image/jpeg;base64,...`) |
| `tags` | string[] | No | Tags to assign |
| `modificationTime` | number | No | Timestamp (ms) to influence sorting order |
| `folderId` | string | No | Destination folder ID |

**Response:**

```json
{
  "status": "success"
}
```

**Example:**

```bash
curl -X POST http://localhost:41595/api/item/addBookmark \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/article",
    "name": "Interesting Article",
    "tags": ["reading", "bookmark"],
    "folderId": "KAY6NTU6UYI5Q"
  }'
```

---

## Common Patterns

### Error Handling

When an API call fails, the response includes an error status:

```json
{
  "status": "error",
  "message": "Description of what went wrong"
}
```

### CORS

For browser-based scripts (e.g. userscripts), use `GM_xmlhttprequest` to bypass CORS restrictions since the API runs on `localhost`.

### Pagination

Use `limit` and `offset` on `GET /api/item/list` to paginate through large collections:

```
GET /api/item/list?limit=50&offset=0    # First page
GET /api/item/list?limit=50&offset=50   # Second page
GET /api/item/list?limit=50&offset=100  # Third page
```

### Sorting

The `orderBy` parameter accepts these values:
- `CREATEDATE` -- sort by creation date (ascending)
- `-CREATEDATE` -- sort by creation date (descending)
- `FILESIZE` / `-FILESIZE` -- sort by file size
- `NAME` / `-NAME` -- sort by name
- `RESOLUTION` / `-RESOLUTION` -- sort by resolution

### Folder Colors

Valid folder colors for `/api/folder/update`:
`red`, `orange`, `green`, `yellow`, `aqua`, `blue`, `purple`, `pink`
