import { ValidationError } from "../application/errors.js";
import type { AddFromUrlOptions } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  parseArgs,
} from "../utils/args.js";
import { parseJsonOption, parseTags, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ImportUrlInput {
  url: string;
  name: string;
  opts: AddFromUrlOptions;
}

export class ImportUrlCommand implements CommandModule<ImportUrlInput> {
  readonly name = "import:url";
  readonly category = "Import";
  readonly description = "Import an item from a URL.";

  help(): string {
    return [
      "Usage: eg import:url --url <url> --name <name> [options]",
      "",
      "Import a file from a URL into Eagle.",
      "",
      "Options:",
      "  --url <url>            Source URL (required)",
      "  --name <name>          Display name (required)",
      "  --website <url>        Source website URL",
      "  --tag <tag>            Tag (repeatable)",
      "  --folderId <id>        Target folder ID",
      "  --annotation <text>    Annotation text",
      "  --headers <json>       Custom headers as JSON object",
      "",
      "Examples:",
      "  eg import:url --url https://example.com/image.png --name \"My Image\"",
      "  eg import:url --url https://example.com/img.jpg --name photo --tag nature --folderId KFOLD1",
    ].join("\n");
  }

  parse(argv: string[]): ImportUrlInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["url", "name", "website", "tag", "folderId", "annotation", "headers"]);
    assertNoMissingOptionValues(parsed, ["url", "name", "website", "tag", "folderId", "annotation", "headers"]);

    const url = getOption(parsed, "url");
    if (!url) throw new ValidationError("Option --url is required.");

    const name = getOption(parsed, "name");
    if (!name) throw new ValidationError("Option --name is required.");

    const opts: AddFromUrlOptions = {};
    const website = getOption(parsed, "website");
    if (website) opts.website = website;
    const tags = parseTags(parsed);
    if (tags) opts.tags = tags;
    const folderId = getOption(parsed, "folderId");
    if (folderId) opts.folderId = folderId;
    const annotation = getOption(parsed, "annotation");
    if (annotation) opts.annotation = annotation;
    const headers = parseJsonOption(parsed, "headers");
    if (headers) opts.headers = headers as Record<string, string>;

    return { url, name, opts };
  }

  async execute(input: ImportUrlInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.addFromUrl(input.url, input.name, input.opts);
    context.output.write(renderJson(result));
  }
}
