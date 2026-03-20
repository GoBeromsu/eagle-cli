import { ValidationError } from "../application/errors.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface FolderRenameInput {
  folderId: string;
  newName: string;
}

export class FolderRenameCommand implements CommandModule<FolderRenameInput> {
  readonly name = "folder:rename";
  readonly category = "Folder";
  readonly description = "Rename a folder.";

  help(): string {
    return [
      "Usage: eg folder:rename --id <folderId> --name <newName>",
      "",
      "Rename an existing folder.",
      "",
      "Options:",
      "  --id <folderId>        Folder ID (required)",
      "  --name <newName>       New folder name (required)",
      "",
      "Examples:",
      "  eg folder:rename --id KFOLDID123 --name \"Renamed Folder\"",
    ].join("\n");
  }

  parse(argv: string[]): FolderRenameInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["id", "name"]);
    assertNoMissingOptionValues(parsed, ["id", "name"]);
    ensureNoPositionals(parsed, "folder:rename");

    const folderId = getOption(parsed, "id");
    if (!folderId) throw new ValidationError("Option --id is required.");

    const newName = getOption(parsed, "name");
    if (!newName) throw new ValidationError("Option --name is required.");

    return { folderId, newName };
  }

  async execute(input: FolderRenameInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.renameFolder(input.folderId, input.newName);
    context.output.write(renderJson(result));
  }
}
