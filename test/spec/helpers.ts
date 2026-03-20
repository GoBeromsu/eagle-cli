import type { OutputPort, EaglePort } from "../../src/application/ports.js";
import type {
  JsonValue,
  ItemListOptions,
  AddFromUrlOptions,
  AddFromUrlItem,
  AddFromPathOptions,
  AddFromPathItem,
  AddBookmarkOptions,
} from "../../src/application/types.js";
import type { CommandContext, CommandModule } from "../../src/commands/types.js";

// ── BufferOutput ───────────────────────────────────────────────

export class BufferOutput implements OutputPort {
  readonly lines: string[] = [];
  readonly errors: string[] = [];

  write(message: string): void {
    this.lines.push(message);
  }

  writeError(message: string): void {
    this.errors.push(message);
  }
}

// ── FakeEaglePort ──────────────────────────────────────────────

type MethodName = keyof EaglePort;

export class FakeEaglePort implements EaglePort {
  private results = new Map<string, JsonValue>();
  readonly calls: Array<{ method: string; args: unknown[] }> = [];

  setResult(method: string, value: JsonValue): void {
    this.results.set(method, value);
  }

  private record(method: string, args: unknown[]): JsonValue {
    this.calls.push({ method, args });
    return this.results.get(method) ?? null;
  }

  lastCall(method?: string): { method: string; args: unknown[] } | undefined {
    if (method) {
      return [...this.calls].reverse().find((c) => c.method === method);
    }
    return this.calls[this.calls.length - 1];
  }

  // ── EaglePort implementation ───────────────────────────────

  async getApplicationInfo(): Promise<JsonValue> {
    return this.record("getApplicationInfo", []);
  }

  async getLibraryInfo(): Promise<JsonValue> {
    return this.record("getLibraryInfo", []);
  }

  async switchLibrary(libraryPath: string): Promise<JsonValue> {
    return this.record("switchLibrary", [libraryPath]);
  }

  async getLibraryHistory(): Promise<JsonValue> {
    return this.record("getLibraryHistory", []);
  }

  async listFolders(): Promise<JsonValue> {
    return this.record("listFolders", []);
  }

  async listRecentFolders(): Promise<JsonValue> {
    return this.record("listRecentFolders", []);
  }

  async createFolder(folderName: string, parent?: string): Promise<JsonValue> {
    return this.record("createFolder", [folderName, parent]);
  }

  async renameFolder(folderId: string, newName: string): Promise<JsonValue> {
    return this.record("renameFolder", [folderId, newName]);
  }

  async updateFolder(
    folderId: string,
    newName?: string,
    newDescription?: string,
    newColor?: string
  ): Promise<JsonValue> {
    return this.record("updateFolder", [folderId, newName, newDescription, newColor]);
  }

  async listItems(options?: ItemListOptions): Promise<JsonValue> {
    return this.record("listItems", [options]);
  }

  async getItemInfo(id: string): Promise<JsonValue> {
    return this.record("getItemInfo", [id]);
  }

  async updateItem(
    id: string,
    tags?: string[],
    annotation?: string,
    url?: string,
    star?: number
  ): Promise<JsonValue> {
    return this.record("updateItem", [id, tags, annotation, url, star]);
  }

  async getItemThumbnail(id: string): Promise<JsonValue> {
    return this.record("getItemThumbnail", [id]);
  }

  async refreshPalette(id: string): Promise<JsonValue> {
    return this.record("refreshPalette", [id]);
  }

  async refreshThumbnail(id: string): Promise<JsonValue> {
    return this.record("refreshThumbnail", [id]);
  }

  async moveToTrash(ids: string[]): Promise<JsonValue> {
    return this.record("moveToTrash", [ids]);
  }

  async addFromUrl(url: string, name: string, opts?: AddFromUrlOptions): Promise<JsonValue> {
    return this.record("addFromUrl", [url, name, opts]);
  }

  async addFromUrls(items: AddFromUrlItem[]): Promise<JsonValue> {
    return this.record("addFromUrls", [items]);
  }

  async addFromPath(path: string, name: string, opts?: AddFromPathOptions): Promise<JsonValue> {
    return this.record("addFromPath", [path, name, opts]);
  }

  async addFromPaths(items: AddFromPathItem[]): Promise<JsonValue> {
    return this.record("addFromPaths", [items]);
  }

  async addBookmark(url: string, name: string, opts?: AddBookmarkOptions): Promise<JsonValue> {
    return this.record("addBookmark", [url, name, opts]);
  }
}

// ── createTestContext ──────────────────────────────────────────

export function createTestContext(
  overrides?: Partial<CommandContext>
): CommandContext & { output: BufferOutput; eagle: FakeEaglePort } {
  const output = overrides?.output instanceof BufferOutput
    ? overrides.output
    : new BufferOutput();
  const eagle = overrides?.eagle instanceof FakeEaglePort
    ? overrides.eagle
    : new FakeEaglePort();
  const config = overrides?.config ?? { baseUrl: "http://localhost:41595" };
  return { output, eagle, config };
}

// ── runCommand ─────────────────────────────────────────────────

export async function runCommand(
  command: CommandModule,
  argv: string[],
  context?: CommandContext
): Promise<{ output: BufferOutput; eagle: FakeEaglePort }> {
  const ctx = context
    ? {
        output: context.output as BufferOutput,
        eagle: context.eagle as FakeEaglePort,
        config: context.config,
      }
    : createTestContext();
  const input = command.parse(argv);
  await command.execute(input, ctx);
  return { output: ctx.output, eagle: ctx.eagle };
}
