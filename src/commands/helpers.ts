import { ValidationError } from "../application/errors.js";
import type { JsonValue } from "../application/types.js";
import { getOption, getOptions, type ParsedArgs } from "../utils/args.js";

export function renderJson(value: JsonValue): string {
  return JSON.stringify(value, null, 2);
}

export function ensureNoPositionals(parsed: ParsedArgs, label: string): void {
  if (parsed.positionals.length > 0) {
    throw new ValidationError(`${label} does not accept positional arguments.`);
  }
}

export function parseIntOption(parsed: ParsedArgs, name: string): number | undefined {
  const value = getOption(parsed, name);
  if (value === undefined) return undefined;
  const num = parseInt(value, 10);
  if (isNaN(num)) throw new ValidationError(`Option --${name} must be a number.`);
  return num;
}

export function parseTags(parsed: ParsedArgs): string[] | undefined {
  const tags = getOptions(parsed, "tag");
  return tags.length > 0 ? tags : undefined;
}

export function parseJsonOption(parsed: ParsedArgs, name: string): JsonValue | undefined {
  const value = getOption(parsed, name);
  if (value === undefined) return undefined;
  try {
    return JSON.parse(value) as JsonValue;
  } catch {
    throw new ValidationError(`Option --${name} must be valid JSON.`);
  }
}
