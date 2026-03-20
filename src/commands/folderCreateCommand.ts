import { ValidationError } from "../application/errors.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface FolderCreateInput {
  folderName: string;
  parent?: string;
}

export class FolderCreateCommand implements CommandModule<FolderCreateInput> {
  readonly name = "folder:create";
  readonly category = "Folder";
  readonly description = "Create a new folder.";

  help(): string {
    return [
      "Usage: eg folder:create --name <folderName> [options]",
      "",
      "Create a new folder in the current library.",
      "",
      "Options:",
      "  --name <folderName>    Name of the new folder (required)",
      "  --parent <folderId>    Parent folder ID for nesting",
      "",
      "Examples:",
      "  eg folder:create --name \"My Folder\"",
      "  eg folder:create --name \"Sub Folder\" --parent KFOLDID123",
    ].join("\n");
  }

  parse(argv: string[]): FolderCreateInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["name", "parent"]);
    assertNoMissingOptionValues(parsed, ["name", "parent"]);
    ensureNoPositionals(parsed, "folder:create");

    const folderName = getOption(parsed, "name");
    if (!folderName) throw new ValidationError("Option --name is required.");

    const parent = getOption(parsed, "parent");
    return { folderName, parent };
  }

  async execute(input: FolderCreateInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.createFolder(input.folderName, input.parent);
    context.output.write(renderJson(result));
  }
}
