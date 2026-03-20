import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

type LibraryHistoryInput = Record<string, never>;

export class LibraryHistoryCommand implements CommandModule<LibraryHistoryInput> {
  readonly name = "library:history";
  readonly category = "Library";
  readonly description = "List recently opened libraries.";

  help(): string {
    return [
      "Usage: eg library:history",
      "",
      "List the recently opened Eagle libraries.",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg library:history",
    ].join("\n");
  }

  parse(argv: string[]): LibraryHistoryInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);
    ensureNoPositionals(parsed, "library:history");
    return {};
  }

  async execute(_input: LibraryHistoryInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.getLibraryHistory();
    context.output.write(renderJson(result));
  }
}
