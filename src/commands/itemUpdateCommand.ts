import { ValidationError } from "../application/errors.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { parseIntOption, parseTags, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemUpdateInput {
  id: string;
  tags?: string[];
  annotation?: string;
  url?: string;
  star?: number;
}

export class ItemUpdateCommand implements CommandModule<ItemUpdateInput> {
  readonly name = "item:update";
  readonly category = "Item";
  readonly description = "Update item properties.";

  help(): string {
    return [
      "Usage: eg item:update <itemId> [options]",
      "",
      "Update properties of an existing item.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  --tag <tag>            Set tag (repeatable, replaces all tags)",
      "  --annotation <text>    Set annotation text",
      "  --url <url>            Set source URL",
      "  --star <0-5>           Set star rating (0 to 5)",
      "",
      "Examples:",
      "  eg item:update KITEMID123 --tag photo --tag nature",
      "  eg item:update KITEMID123 --annotation \"Nice shot\"",
      "  eg item:update KITEMID123 --star 5",
      "  eg item:update KITEMID123 --url https://example.com",
    ].join("\n");
  }

  parse(argv: string[]): ItemUpdateInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["tag", "annotation", "url", "star"]);
    assertNoMissingOptionValues(parsed, ["tag", "annotation", "url", "star"]);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    const tags = parseTags(parsed);
    const annotation = getOption(parsed, "annotation");
    const url = getOption(parsed, "url");
    const star = parseIntOption(parsed, "star");

    return { id, tags, annotation, url, star };
  }

  async execute(input: ItemUpdateInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.updateItem(
      input.id,
      input.tags,
      input.annotation,
      input.url,
      input.star
    );
    context.output.write(renderJson(result));
  }
}
