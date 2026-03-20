import { assertNoUnknownOptions, parseArgs } from "../utils/args.js";
import { ensureNoPositionals, renderJson } from "./helpers.js";
import type { CommandContext, CommandModule } from "./types.js";

type AppInfoInput = Record<string, never>;

export class AppInfoCommand implements CommandModule<AppInfoInput> {
  readonly name = "app:info";
  readonly category = "Application";
  readonly description = "Show Eagle application info.";

  help(): string {
    return [
      "Usage: eg app:info",
      "",
      "Display information about the running Eagle application,",
      "including version and platform details.",
      "",
      "Options:",
      "  (none)",
      "",
      "Examples:",
      "  eg app:info",
    ].join("\n");
  }

  parse(argv: string[]): AppInfoInput {
    const parsed = parseArgs(argv);
    assertNoUnknownOptions(parsed, []);
    ensureNoPositionals(parsed, "app:info");
    return {};
  }

  async execute(_input: AppInfoInput, context: CommandContext): Promise<void> {
    const result = await context.eagle.getApplicationInfo();
    context.output.write(renderJson(result));
  }
}
