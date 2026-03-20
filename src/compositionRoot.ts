import type { EagleConfig } from "./application/types.js";
import type { EaglePort, OutputPort } from "./application/ports.js";
import { NodeHttpClient } from "./infrastructure/httpClient.js";
import { HttpEagleAdapter } from "./adapters/http/HttpEagleAdapter.js";
import { ConsoleOutputAdapter } from "./adapters/output/ConsoleOutputAdapter.js";
import { CommandRegistry } from "./commands/CommandRegistry.js";
import { AppInfoCommand } from "./commands/appInfoCommand.js";
import { LibraryInfoCommand } from "./commands/libraryInfoCommand.js";
import { LibrarySwitchCommand } from "./commands/librarySwitchCommand.js";
import { LibraryHistoryCommand } from "./commands/libraryHistoryCommand.js";
import { FolderListCommand } from "./commands/folderListCommand.js";
import { FolderRecentCommand } from "./commands/folderRecentCommand.js";
import { FolderCreateCommand } from "./commands/folderCreateCommand.js";
import { FolderRenameCommand } from "./commands/folderRenameCommand.js";
import { FolderUpdateCommand } from "./commands/folderUpdateCommand.js";
import { ItemListCommand } from "./commands/itemListCommand.js";
import { ItemInfoCommand } from "./commands/itemInfoCommand.js";
import { ItemUpdateCommand } from "./commands/itemUpdateCommand.js";
import { ItemThumbnailCommand } from "./commands/itemThumbnailCommand.js";
import { ItemPaletteCommand } from "./commands/itemPaletteCommand.js";
import { ItemRefreshThumbnailCommand } from "./commands/itemRefreshThumbnailCommand.js";
import { ItemTrashCommand } from "./commands/itemTrashCommand.js";
import { ImportUrlCommand } from "./commands/importUrlCommand.js";
import { ImportUrlsCommand } from "./commands/importUrlsCommand.js";
import { ImportPathCommand } from "./commands/importPathCommand.js";
import { ImportPathsCommand } from "./commands/importPathsCommand.js";
import { ImportBookmarkCommand } from "./commands/importBookmarkCommand.js";

export interface Runtime {
  output: OutputPort;
  eagle: EaglePort;
  registry: CommandRegistry;
  config: EagleConfig;
}

export function createRuntime(): Runtime {
  const config: EagleConfig = {
    baseUrl: process.env["EAGLE_BASE_URL"] ?? "http://localhost:41595",
  };

  const http = new NodeHttpClient();
  const eagle = new HttpEagleAdapter(http, config.baseUrl);
  const output = new ConsoleOutputAdapter();

  const registry = new CommandRegistry();
  registry.register(new AppInfoCommand());
  registry.register(new LibraryInfoCommand());
  registry.register(new LibrarySwitchCommand());
  registry.register(new LibraryHistoryCommand());
  registry.register(new FolderListCommand());
  registry.register(new FolderRecentCommand());
  registry.register(new FolderCreateCommand());
  registry.register(new FolderRenameCommand());
  registry.register(new FolderUpdateCommand());
  registry.register(new ItemListCommand());
  registry.register(new ItemInfoCommand());
  registry.register(new ItemUpdateCommand());
  registry.register(new ItemThumbnailCommand());
  registry.register(new ItemPaletteCommand());
  registry.register(new ItemRefreshThumbnailCommand());
  registry.register(new ItemTrashCommand());
  registry.register(new ImportUrlCommand());
  registry.register(new ImportUrlsCommand());
  registry.register(new ImportPathCommand());
  registry.register(new ImportPathsCommand());
  registry.register(new ImportBookmarkCommand());

  return { output, eagle, registry, config };
}
