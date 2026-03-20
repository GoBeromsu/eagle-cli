import { ValidationError } from "../application/errors.js";
import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemThumbnailInput {
  id: string;
}

export class ItemThumbnailCommand implements CommandModule<ItemThumbnailInput> {
  readonly name = "item:thumbnail";
  readonly category = "Item";
  readonly description = "Get item thumbnail path.";

  help(): string {
    return [
      "Usage: eg item:thumbnail <itemId>",
      "",
      "Get the thumbnail path for a specific item.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg item:thumbnail KITEMID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemThumbnailInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    return { id };
  }

  async execute(input: ItemThumbnailInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.getItemThumbnail(input.id);
    context.output.write(renderJson(result));
  }
}
