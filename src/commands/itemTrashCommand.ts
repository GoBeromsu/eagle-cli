import { ValidationError } from "../application/errors.js";
import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemTrashInput {
  id: string;
}

export class ItemTrashCommand implements CommandModule<ItemTrashInput> {
  readonly name = "item:trash";
  readonly category = "Item";
  readonly description = "Move item to trash.";

  help(): string {
    return [
      "Usage: eg item:trash <itemId>",
      "",
      "Move an item to the trash.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg item:trash KITEMID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemTrashInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    return { id };
  }

  async execute(input: ItemTrashInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.moveToTrash([input.id]);
    context.output.write(renderJson(result));
  }
}
