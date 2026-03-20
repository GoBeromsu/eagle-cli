import { ValidationError } from "../application/errors.js";
import type { AddFromPathItem, JsonValue } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ImportPathsInput {
  items: AddFromPathItem[];
}

export class ImportPathsCommand implements CommandModule<ImportPathsInput> {
  readonly name = "import:paths";
  readonly category = "Import";
  readonly description = "Import multiple items from local paths.";

  help(): string {
    return [
      "Usage: eg import:paths --json <itemsJson>",
      "",
      "Import multiple local files into Eagle.",
      "The JSON should be an array of objects with path, name, and optional fields.",
      "",
      "Options:",
      "  --json <itemsJson>     JSON array of items (required)",
      "",
      "Item fields:",
      "  path (required), name (required), website, tags, folderId, annotation",
      "",
      "Examples:",
      '  eg import:paths --json \'[{"path":"/tmp/a.png","name":"A"},{"path":"/tmp/b.png","name":"B"}]\'',
    ].join("\n");
  }

  parse(argv: string[]): ImportPathsInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["json"]);
    assertNoMissingOptionValues(parsed, ["json"]);
    ensureNoPositionals(parsed, "import:paths");

    const json = getOption(parsed, "json");
    if (!json) throw new ValidationError("Option --json is required.");

    let items: JsonValue;
    try {
      items = JSON.parse(json) as JsonValue;
    } catch {
      throw new ValidationError("Option --json must be valid JSON.");
    }

    if (!Array.isArray(items)) {
      throw new ValidationError("Option --json must be a JSON array.");
    }

    return { items: items as unknown as AddFromPathItem[] };
  }

  async execute(input: ImportPathsInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.addFromPaths(input.items);
    context.output.write(renderJson(result));
  }
}
