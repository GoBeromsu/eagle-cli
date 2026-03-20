import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

type LibraryInfoInput = Record<string, never>;

export class LibraryInfoCommand implements CommandModule<LibraryInfoInput> {
  readonly name = "library:info";
  readonly category = "Library";
  readonly description = "Show current library info.";

  help(): string {
    return [
      "Usage: eg library:info",
      "",
      "Display information about the currently active Eagle library.",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg library:info",
    ].join("\n");
  }

  parse(argv: string[]): LibraryInfoInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);
    ensureNoPositionals(parsed, "library:info");
    return {};
  }

  async execute(_input: LibraryInfoInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.getLibraryInfo();
    context.output.write(renderJson(result));
  }
}
