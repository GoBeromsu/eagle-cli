import { ValidationError } from "../application/errors.js";
import type { AddFromUrlItem, JsonValue } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ImportUrlsInput {
  items: AddFromUrlItem[];
}

export class ImportUrlsCommand implements CommandModule<ImportUrlsInput> {
  readonly name = "import:urls";
  readonly category = "Import";
  readonly description = "Import multiple items from URLs.";

  help(): string {
    return [
      "Usage: eg import:urls --json <itemsJson>",
      "",
      "Import multiple files from URLs into Eagle.",
      "The JSON should be an array of objects with url, name, and optional fields.",
      "",
      "Options:",
      "  --json <itemsJson>     JSON array of items (required)",
      "",
      "Item fields:",
      "  url (required), name (required), website, tags, folderId, annotation, headers",
      "",
      "Examples:",
      '  eg import:urls --json \'[{"url":"https://example.com/a.png","name":"A"},{"url":"https://example.com/b.png","name":"B"}]\'',
    ].join("\n");
  }

  parse(argv: string[]): ImportUrlsInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["json"]);
    assertNoMissingOptionValues(parsed, ["json"]);
    ensureNoPositionals(parsed, "import:urls");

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

    return { items: items as unknown as AddFromUrlItem[] };
  }

  async execute(input: ImportUrlsInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.addFromUrls(input.items);
    context.output.write(renderJson(result));
  }
}
