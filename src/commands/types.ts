import type { EaglePort, OutputPort } from "../application/ports.js";
import type { EagleConfig } from "../application/types.js";

export interface CommandContext {
  output: OutputPort;
  eagle: EaglePort;
  config: EagleConfig;
}

export interface CommandModule<TInput = unknown> {
  name: string;
  category: string;
  description: string;
  help(context?: CommandContext): string;
  parse(argv: string[], context?: CommandContext): TInput;
  execute(input: TInput, context: CommandContext): Promise<void>;
}
