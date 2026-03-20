import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

type FolderRecentInput = Record<string, never>;

export class FolderRecentCommand implements CommandModule<FolderRecentInput> {
  readonly name = "folder:recent";
  readonly category = "Folder";
  readonly description = "List recently used folders.";

  help(): string {
    return [
      "Usage: eg folder:recent",
      "",
      "List recently used folders in the current library.",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg folder:recent",
    ].join("\n");
  }

  parse(argv: string[]): FolderRecentInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);
    ensureNoPositionals(parsed, "folder:recent");
    return {};
  }

  async execute(_input: FolderRecentInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.listRecentFolders();
    context.output.write(renderJson(result));
  }
}
