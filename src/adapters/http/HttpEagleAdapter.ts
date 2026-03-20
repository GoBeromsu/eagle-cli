import type { EaglePort } from "../../application/ports.js";
import type {
  JsonValue,
  ItemListOptions,
  AddFromUrlOptions,
  AddFromUrlItem,
  AddFromPathOptions,
  AddFromPathItem,
  AddBookmarkOptions,
} from "../../application/types.js";
import { ConnectionError, ExternalToolError } from "../../application/errors.js";
import type { HttpClient } from "../../infrastructure/httpClient.js";

export class HttpEagleAdapter implements EaglePort {
  private readonly http: HttpClient;
  private readonly baseUrl: string;

  constructor(http: HttpClient, baseUrl: string) {
    this.http = http;
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  // ── Application ─────────────────────────────────────────────

  async getApplicationInfo(): Promise<JsonValue> {
    return this.get("/api/application/info");
  }

  // ── Library ─────────────────────────────────────────────────

  async getLibraryInfo(): Promise<JsonValue> {
    return this.get("/api/library/info");
  }

  async switchLibrary(libraryPath: string): Promise<JsonValue> {
    return this.post("/api/library/switch", { libraryPath });
  }

  async getLibraryHistory(): Promise<JsonValue> {
    return this.get("/api/library/history");
  }

  // ── Folder ──────────────────────────────────────────────────

  async listFolders(): Promise<JsonValue> {
    return this.get("/api/folder/list");
  }

  async listRecentFolders(): Promise<JsonValue> {
    return this.get("/api/folder/listRecent");
  }

  async createFolder(folderName: string, parent?: string): Promise<JsonValue> {
    const body: Record<string, string> = { folderName };
    if (parent) body["parent"] = parent;
    return this.post("/api/folder/create", body);
  }

  async renameFolder(folderId: string, newName: string): Promise<JsonValue> {
    return this.post("/api/folder/rename", { folderId, newName });
  }

  async updateFolder(
    folderId: string,
    newName?: string,
    newDescription?: string,
    newColor?: string
  ): Promise<JsonValue> {
    const body: Record<string, string> = { folderId };
    if (newName !== undefined) body["newName"] = newName;
    if (newDescription !== undefined) body["newDescription"] = newDescription;
    if (newColor !== undefined) body["newColor"] = newColor;
    return this.post("/api/folder/update", body);
  }

  // ── Item ────────────────────────────────────────────────────

  async listItems(options?: ItemListOptions): Promise<JsonValue> {
    const params = new URLSearchParams();
    if (options?.limit !== undefined) params.set("limit", String(options.limit));
    if (options?.offset !== undefined) params.set("offset", String(options.offset));
    if (options?.orderBy) params.set("orderBy", options.orderBy);
    if (options?.keyword) params.set("keyword", options.keyword);
    if (options?.ext) params.set("ext", options.ext);
    if (options?.tags) {
      for (const tag of options.tags) params.append("tags", tag);
    }
    if (options?.folders) {
      for (const folder of options.folders) params.append("folders", folder);
    }
    const query = params.toString();
    const path = query ? `/api/item/list?${query}` : "/api/item/list";
    return this.get(path);
  }

  async getItemInfo(id: string): Promise<JsonValue> {
    return this.get(`/api/item/info?id=${encodeURIComponent(id)}`);
  }

  async updateItem(
    id: string,
    tags?: string[],
    annotation?: string,
    url?: string,
    star?: number
  ): Promise<JsonValue> {
    const body: Record<string, JsonValue> = { id };
    if (tags !== undefined) body["tags"] = tags as unknown as JsonValue;
    if (annotation !== undefined) body["annotation"] = annotation;
    if (url !== undefined) body["url"] = url;
    if (star !== undefined) body["star"] = star;
    return this.post("/api/item/update", body);
  }

  async getItemThumbnail(id: string): Promise<JsonValue> {
    return this.get(`/api/item/thumbnail?id=${encodeURIComponent(id)}`);
  }

  async refreshPalette(id: string): Promise<JsonValue> {
    return this.post("/api/item/refreshPalette", { id });
  }

  async refreshThumbnail(id: string): Promise<JsonValue> {
    return this.post("/api/item/refreshThumbnail", { id });
  }

  async moveToTrash(ids: string[]): Promise<JsonValue> {
    return this.post("/api/item/moveToTrash", { itemIds: ids });
  }

  // ── Import ──────────────────────────────────────────────────

  async addFromUrl(url: string, name: string, opts?: AddFromUrlOptions): Promise<JsonValue> {
    const body: Record<string, JsonValue> = { url, name };
    if (opts?.website) body["website"] = opts.website;
    if (opts?.tags) body["tags"] = opts.tags as unknown as JsonValue;
    if (opts?.folderId) body["folderId"] = opts.folderId;
    if (opts?.annotation) body["annotation"] = opts.annotation;
    if (opts?.headers) body["headers"] = opts.headers as unknown as JsonValue;
    return this.post("/api/item/addFromURL", body);
  }

  async addFromUrls(items: AddFromUrlItem[]): Promise<JsonValue> {
    return this.post("/api/item/addFromURLs", { items: items as unknown as JsonValue });
  }

  async addFromPath(path: string, name: string, opts?: AddFromPathOptions): Promise<JsonValue> {
    const body: Record<string, JsonValue> = { path, name };
    if (opts?.website) body["website"] = opts.website;
    if (opts?.tags) body["tags"] = opts.tags as unknown as JsonValue;
    if (opts?.folderId) body["folderId"] = opts.folderId;
    if (opts?.annotation) body["annotation"] = opts.annotation;
    return this.post("/api/item/addFromPath", body);
  }

  async addFromPaths(items: AddFromPathItem[]): Promise<JsonValue> {
    return this.post("/api/item/addFromPaths", { items: items as unknown as JsonValue });
  }

  async addBookmark(url: string, name: string, opts?: AddBookmarkOptions): Promise<JsonValue> {
    const body: Record<string, JsonValue> = { url, name };
    if (opts?.base64) body["base64"] = opts.base64;
    if (opts?.tags) body["tags"] = opts.tags as unknown as JsonValue;
    if (opts?.folderId) body["folderId"] = opts.folderId;
    return this.post("/api/item/addBookmark", body);
  }

  // ── HTTP helpers ────────────────────────────────────────────

  private async get(path: string): Promise<JsonValue> {
    try {
      const response = await this.http.request("GET", `${this.baseUrl}${path}`);
      return this.unwrapResponse(response.body);
    } catch (error) {
      throw this.wrapConnectionError(error);
    }
  }

  private async post(path: string, body?: Record<string, JsonValue>): Promise<JsonValue> {
    try {
      const response = await this.http.request("POST", `${this.baseUrl}${path}`, {
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      return this.unwrapResponse(response.body);
    } catch (error) {
      throw this.wrapConnectionError(error);
    }
  }

  private unwrapResponse(body: string): JsonValue {
    const parsed = JSON.parse(body) as Record<string, JsonValue>;
    if (parsed["status"] !== "success") {
      throw new ExternalToolError(
        `Eagle API error: ${body.slice(0, 500)}`
      );
    }
    return parsed["data"] ?? null;
  }

  private wrapConnectionError(error: unknown): Error {
    if (error instanceof ConnectionError || error instanceof ExternalToolError) {
      return error;
    }
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes("ECONNREFUSED") ||
      message.includes("fetch failed") ||
      message.includes("network")
    ) {
      return new ConnectionError(
        "Cannot connect to Eagle. Is the Eagle app running?"
      );
    }
    return error instanceof Error ? error : new Error(message);
  }
}
