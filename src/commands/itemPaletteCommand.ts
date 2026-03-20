import { ValidationError } from "../application/errors.js";
import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemPaletteInput {
  id: string;
}

export class ItemPaletteCommand implements CommandModule<ItemPaletteInput> {
  readonly name = "item:palette";
  readonly category = "Item";
  readonly description = "Refresh item color palette.";

  help(): string {
    return [
      "Usage: eg item:palette <itemId>",
      "",
      "Refresh the color palette for a specific item.",
      "",
      "Arguments:",
      "  <itemId>               Item ID (required)",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg item:palette KITEMID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemPaletteInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);

    const id = parsed.positionals[0];
    if (!id) throw new ValidationError("Item ID is required.");

    return { id };
  }

  async execute(input: ItemPaletteInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.refreshPalette(input.id);
    context.output.write(renderJson(result));
  }
}
