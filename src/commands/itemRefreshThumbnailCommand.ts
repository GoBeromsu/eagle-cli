import { ValidationError } from "../application/errors.js";
import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemRefreshThumbnailInput {
  id: string;
}

export class ItemRefreshThumbnailCommand implements CommandModule<ItemRefreshThumbnailInput> {
  readonly name = "item:refresh-thumbnail";
  readonly category = "Item";
  readonly description = "Refresh item thumbnail.";

  help(): string {
    return [
      "Usage: eg item:refresh-thumbnail <itemId>",
      "",
      "Regenerate the thumbnail for a specific item.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg item:refresh-thumbnail KITEMID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemRefreshThumbnailInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    return { id };
  }

  async execute(input: ItemRefreshThumbnailInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.refreshThumbnail(input.id);
    context.output.write(renderJson(result));
  }
}
