import { ValidationError } from "../application/errors.js";
import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemInfoInput {
  id: string;
}

export class ItemInfoCommand implements CommandModule<ItemInfoInput> {
  readonly name = "item:info";
  readonly category = "Item";
  readonly description = "Get item details.";

  help(): string {
    return [
      "Usage: eg item:info <itemId>",
      "",
      "Display detailed information about a specific item.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg item:info KITEMID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemInfoInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    return { id };
  }

  async execute(input: ItemInfoInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.getItemInfo(input.id);
    context.output.write(renderJson(result));
  }
}
