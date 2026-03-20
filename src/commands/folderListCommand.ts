import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

type FolderListInput = Record<string, never>;

export class FolderListCommand implements CommandModule<FolderListInput> {
  readonly name = "folder:list";
  readonly category = "Folder";
  readonly description = "List all folders.";

  help(): string {
    return [
      "Usage: eg folder:list",
      "",
      "List all folders in the current library.",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg folder:list",
    ].join("\n");
  }

  parse(argv: string[]): FolderListInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);
    ensureNoPositionals(parsed, "folder:list");
    return {};
  }

  async execute(_input: FolderListInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.listFolders();
    context.output.write(renderJson(result));
  }
}
