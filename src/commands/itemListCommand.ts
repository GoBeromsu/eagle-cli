import type { ItemListOptions } from "../application/types.js";
import {
  assertNoMissingOptionValues,
  assertNoUnknownOptions,
  getOption,
  getOptions,
  parseArgs,
} from "../utils/args.js";
import { ensureNoPositionals, parseIntOption, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

interface ItemListInput {
  options: ItemListOptions;
}

export class ItemListCommand implements CommandModule<ItemListInput> {
  readonly name = "item:list";
  readonly category = "Item";
  readonly description = "List items.";

  help(): string {
    return [
      "Usage: eg item:list [options]",
      "",
      "List items in the current library.",
      "",
      "Options:",
      "  --limit <n>            Maximum number of results",
      "  --offset <n>           Offset for pagination",
      "  --orderBy <field>      Order by field (e.g. CREATEDATE, FILESIZE)",
      "  --keyword <text>       Filter by keyword",
      "  --ext <extension>      Filter by file extension",
      "  --tag <tag>            Filter by tag (repeatable)",
      "  --folder <folderId>    Filter by folder (repeatable)",
      "",
      "Examples:",
      "  eg item:list",
      "  eg item:list --limit 10 --offset 0",
      "  eg item:list --keyword \"photo\" --ext png",
      "  eg item:list --tag nature --tag landscape",
      "  eg item:list --folder KFOLDID123",
    ].join("\n");
  }

  parse(argv: string[]): ItemListInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, ["limit", "offset", "orderBy", "keyword", "ext", "tag", "folder"]);
    assertNoMissingOptionValues(parsed, ["limit", "offset", "orderBy", "keyword", "ext", "tag", "folder"]);
    ensureNoPositionals(parsed, "item:list");

    const limit = parseIntOption(parsed, "limit");
    const offset = parseIntOption(parsed, "offset");
    const orderBy = getOption(parsed, "orderBy");
    const keyword = getOption(parsed, "keyword");
    const ext = getOption(parsed, "ext");
    const tags = getOptions(parsed, "tag");
    const folders = getOptions(parsed, "folder");

    const options: ItemListOptions = {};
    if (limit !== undefined) options.limit = limit;
    if (offset !== undefined) options.offset = offset;
    if (orderBy) options.orderBy = orderBy;
    if (keyword) options.keyword = keyword;
    if (ext) options.ext = ext;
    if (tags.length > 0) options.tags = tags;
    if (folders.length > 0) options.folders = folders;

    return { options };
  }

  async execute(input: ItemListInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.listItems(
      Object.keys(input.options).length > 0 ? input.options : undefined
    );
    context.output.write(renderJson(result));
  }
}
