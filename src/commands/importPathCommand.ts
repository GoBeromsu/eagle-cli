import { ValidationError } from "../application/errors.js";
import type { AddFromPathOptions } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { parseTags, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ImportPathInput {
  path: string;
  name: string;
  opts: AddFromPathOptions;
}

export class ImportPathCommand implements CommandModule<ImportPathInput> {
  readonly name = "import:path";
  readonly category = "Import";
  readonly description = "Import an item from a local path.";

  help(): string {
    return [
      "Usage: eg import:path --path <filePath> --name <name> [options]",
      "",
      "Import a local file into Eagle.",
      "",
      "Options:",
      "  --path <filePath>      Local file path (required)",
      "  --name <name>          Display name (required)",
      "  --website <url>        Source website URL",
      "  --tag <tag>            Tag (repeatable)",
      "  --folderId <id>        Target folder ID",
      "  --annotation <text>    Annotation text",
      "",
      "Examples:",
      "  eg import:path --path /tmp/image.png --name \"My Image\"",
      "  eg import:path --path ./photo.jpg --name photo --tag nature --folderId KFOLD1",
    ].join("\n");
  }

  parse(argv: string[]): ImportPathInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["path", "name", "website", "tag", "folderId", "annotation"]);
    assertNoMissingOptionValues(parsed, ["path", "name", "website", "tag", "folderId", "annotation"]);

    const path = getOption(parsed, "path");
    if (!path) throw new ValidationError("Option --path is required.");

    const name = getOption(parsed, "name");
    if (!name) throw new ValidationError("Option --name is required.");

    const opts: AddFromPathOptions = {};
    const website = getOption(parsed, "website");
    if (website) opts.website = website;
    const tags = parseTags(parsed);
    if (tags) opts.tags = tags;
    const folderId = getOption(parsed, "folderId");
    if (folderId) opts.folderId = folderId;
    const annotation = getOption(parsed, "annotation");
    if (annotation) opts.annotation = annotation;

    return { path, name, opts };
  }

  async execute(input: ImportPathInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.addFromPath(input.path, input.name, input.opts);
    context.output.write(renderJson(result));
  }
}
