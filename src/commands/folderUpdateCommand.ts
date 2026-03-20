import { ValidationError } from "../application/errors.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface FolderUpdateInput {
  folderId: string;
  newName?: string;
  newDescription?: string;
  newColor?: string;
}

export class FolderUpdateCommand implements CommandModule<FolderUpdateInput> {
  readonly name = "folder:update";
  readonly category = "Folder";
  readonly description = "Update folder properties.";

  help(): string {
    return [
      "Usage: eg folder:update --id <folderId> [options]",
      "",
      "Update properties of an existing folder.",
      "",
      "Options:",
      "  --id <folderId>            Folder ID (required)",
      "  --name <newName>           New folder name",
      "  --description <text>       New folder description",
      "  --color <color>            New folder color (e.g. \"red\", \"#ff0000\")",
      "",
      "Examples:",
      "  eg folder:update --id KFOLDID123 --name \"New Name\"",
      "  eg folder:update --id KFOLDID123 --color red --description \"Updated\"",
    ].join("\n");
  }

  parse(argv: string[]): FolderUpdateInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["id", "name", "description", "color"]);
    assertNoMissingOptionValues(parsed, ["id", "name", "description", "color"]);
    ensureNoPositionals(parsed, "folder:update");

    const folderId = getOption(parsed, "id");
    if (!folderId) throw new ValidationError("Option --id is required.");

    const newName = getOption(parsed, "name");
    const newDescription = getOption(parsed, "description");
    const newColor = getOption(parsed, "color");

    return { folderId, newName, newDescription, newColor };
  }

  async execute(input: FolderUpdateInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.updateFolder(
      input.folderId,
      input.newName,
      input.newDescription,
      input.newColor
    );
    context.output.write(renderJson(result));
  }
}
