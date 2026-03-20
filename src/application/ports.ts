import type {
  JsonValue,
  ItemListOptions,
  AddFromUrlOptions,
  AddFromUrlItem,
  AddFromPathOptions,
  AddFromPathItem,
  AddBookmarkOptions,
} from "./types.js";

export interface EaglePort {
  getApplicationInfo(): Promise<JsonValue>;
  getLibraryInfo(): Promise<JsonValue>;
  switchLibrary(libraryPath: string): Promise<JsonValue>;
  getLibraryHistory(): Promise<JsonValue>;
  listFolders(): Promise<JsonValue>;
  listRecentFolders(): Promise<JsonValue>;
  createFolder(folderName: string, parent?: string): Promise<JsonValue>;
  renameFolder(folderId: string, newName: string): Promise<JsonValue>;
  updateFolder(folderId: string, newName?: string, newDescription?: string, newColor?: string): Promise<JsonValue>;
  listItems(options?: ItemListOptions): Promise<JsonValue>;
  getItemInfo(id: string): Promise<JsonValue>;
  updateItem(id: string, tags?: string[], annotation?: string, url?: string, star?: number): Promise<JsonValue>;
  getItemThumbnail(id: string): Promise<JsonValue>;
  refreshPalette(id: string): Promise<JsonValue>;
  refreshThumbnail(id: string): Promise<JsonValue>;
  moveToTrash(ids: string[]): Promise<JsonValue>;
  addFromUrl(url: string, name: string, opts?: AddFromUrlOptions): Promise<JsonValue>;
  addFromUrls(items: AddFromUrlItem[]): Promise<JsonValue>;
  addFromPath(path: string, name: string, opts?: AddFromPathOptions): Promise<JsonValue>;
  addFromPaths(items: AddFromPathItem[]): Promise<JsonValue>;
  addBookmark(url: string, name: string, opts?: AddBookmarkOptions): Promise<JsonValue>;
}

export interface OutputPort {
  write(message: string): void;
  writeError(message: string): void;
}
