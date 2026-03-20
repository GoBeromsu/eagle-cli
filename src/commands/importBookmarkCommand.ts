import { ValidationError } from "../application/errors.js";
import type { AddBookmarkOptions } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { parseTags, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ImportBookmarkInput {
  url: string;
  name: string;
  opts: AddBookmarkOptions;
}

export class ImportBookmarkCommand implements CommandModule<ImportBookmarkInput> {
  readonly name = "import:bookmark";
  readonly category = "Import";
  readonly description = "Import a bookmark.";

  help(): string {
    return [
      "Usage: eg import:bookmark --url <url> --name <name> [options]",
      "",
      "Import a bookmark (web page link) into Eagle.",
      "",
      "Options:",
      "  --url <url>            Bookmark URL (required)",
      "  --name <name>          Display name (required)",
      "  --base64 <data>        Base64-encoded thumbnail image",
      "  --tag <tag>            Tag (repeatable)",
      "  --folderId <id>        Target folder ID",
      "",
      "Examples:",
      "  eg import:bookmark --url https://example.com --name \"Example Site\"",
      "  eg import:bookmark --url https://example.com --name \"Example\" --tag reference --folderId KFOLD1",
    ].join("\n");
  }

  parse(argv: string[]): ImportBookmarkInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["url", "name", "base64", "tag", "folderId"]);
    assertNoMissingOptionValues(parsed, ["url", "name", "base64", "tag", "folderId"]);

    const url = getOption(parsed, "url");
    if (!url) throw new ValidationError("Option --url is required.");

    const name = getOption(parsed, "name");
    if (!name) throw new ValidationError("Option --name is required.");

    const opts: AddBookmarkOptions = {};
    const base64 = getOption(parsed, "base64");
    if (base64) opts.base64 = base64;
    const tags = parseTags(parsed);
    if (tags) opts.tags = tags;
    const folderId = getOption(parsed, "folderId");
    if (folderId) opts.folderId = folderId;

    return { url, name, opts };
  }

  async execute(input: ImportBookmarkInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.addBookmark(input.url, input.name, input.opts);
    context.output.write(renderJson(result));
  }
}
