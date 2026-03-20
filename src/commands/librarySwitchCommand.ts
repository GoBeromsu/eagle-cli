import { ValidationError } from "../application/errors.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface LibrarySwitchInput {
  libraryPath: string;
}

export class LibrarySwitchCommand implements CommandModule<LibrarySwitchInput> {
  readonly name = "library:switch";
  readonly category = "Library";
  readonly description = "Switch to a different library.";

  help(): string {
    return [
      "Usage: eg library:switch --path <libraryPath>",
      "",
      "Switch the active Eagle library to the specified path.",
      "",
      "Options:",
      "  --path <libraryPath>   Path to the .library folder (required)",
      "",
      "Examples:",
      "  eg library:switch --path /Users/me/Pictures/MyLibrary.library",
    ].join("\n");
  }

  parse(argv: string[]): LibrarySwitchInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["path"]);
    assertNoMissingOptionValues(parsed, ["path"]);
    ensureNoPositionals(parsed, "library:switch");

    const libraryPath = getOption(parsed, "path");
    if (!libraryPath) throw new ValidationError("Option --path is required.");

    return { libraryPath };
  }

  async execute(input: LibrarySwitchInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.switchLibrary(input.libraryPath);
    context.output.write(renderJson(result));
  }
}
