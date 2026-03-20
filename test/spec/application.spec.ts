import { describe, it, expect, beforeEach } from "vitest";
import { BufferOutput, FakeEaglePort, createTestContext, runCommand } from "./helpers.js";
import type { CommandContext } from "../../src/commands/types.js";
import { AppInfoCommand } from "../../src/commands/appInfoCommand.js";
import { LibraryInfoCommand } from "../../src/commands/libraryInfoCommand.js";
import { LibrarySwitchCommand } from "../../src/commands/librarySwitchCommand.js";
import { LibraryHistoryCommand } from "../../src/commands/libraryHistoryCommand.js";

// ── app:info ───────────────────────────────────────────────────

describe("app:info", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new AppInfoCommand();
    expect(cmd.name).toBe("app:info");
    expect(cmd.category).toBe("Application");
    expect(cmd.description).toBeTruthy();
  });

  it("parses empty args", () => {
    const cmd = new AppInfoCommand();
    const input = cmd.parse([]);
    expect(input).toEqual({});
  });

  it("rejects unknown options", () => {
    const cmd = new AppInfoCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new AppInfoCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes and outputs JSON", async () => {
    eagle.setResult("getApplicationInfo", { version: "3.0", platform: "darwin" });
    const cmd = new AppInfoCommand();
    const input = cmd.parse([]);
    await cmd.execute(input, context);
    expect(JSON.parse(output.lines[0]!)).toEqual({ version: "3.0", platform: "darwin" });
  });

  it("calls getApplicationInfo on the port", async () => {
    const cmd = new AppInfoCommand();
    await runCommand(cmd, [], context);
    expect(eagle.lastCall()?.method).toBe("getApplicationInfo");
  });

  it("produces help text", () => {
    const cmd = new AppInfoCommand();
    const help = cmd.help();
    expect(help).toContain("app:info");
    expect(help).toContain("Usage");
  });
});

// ── library:info ───────────────────────────────────────────────

describe("library:info", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new LibraryInfoCommand();
    expect(cmd.name).toBe("library:info");
    expect(cmd.category).toBe("Library");
  });

  it("parses empty args", () => {
    const cmd = new LibraryInfoCommand();
    const input = cmd.parse([]);
    expect(input).toEqual({});
  });

  it("rejects unknown options", () => {
    const cmd = new LibraryInfoCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new LibraryInfoCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls getLibraryInfo", async () => {
    eagle.setResult("getLibraryInfo", { name: "MyLib", path: "/foo" });
    const cmd = new LibraryInfoCommand();
    await cmd.execute(cmd.parse([]), context);
    expect(eagle.lastCall()?.method).toBe("getLibraryInfo");
    expect(JSON.parse(output.lines[0]!)).toEqual({ name: "MyLib", path: "/foo" });
  });

  it("produces help text", () => {
    const cmd = new LibraryInfoCommand();
    expect(cmd.help()).toContain("library:info");
  });
});

// ── library:switch ─────────────────────────────────────────────

describe("library:switch", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new LibrarySwitchCommand();
    expect(cmd.name).toBe("library:switch");
    expect(cmd.category).toBe("Library");
  });

  it("parses --path option", () => {
    const cmd = new LibrarySwitchCommand();
    const input = cmd.parse(["--path", "/Users/me/lib.library"]);
    expect(input).toEqual({ libraryPath: "/Users/me/lib.library" });
  });

  it("parses --path=value syntax", () => {
    const cmd = new LibrarySwitchCommand();
    const input = cmd.parse(["--path=/tmp/my.library"]);
    expect(input).toEqual({ libraryPath: "/tmp/my.library" });
  });

  it("throws when --path is missing", () => {
    const cmd = new LibrarySwitchCommand();
    expect(() => cmd.parse([])).toThrow(/--path is required/);
  });

  it("throws when --path has no value", () => {
    const cmd = new LibrarySwitchCommand();
    expect(() => cmd.parse(["--path"])).toThrow(/requires a value/);
  });

  it("rejects unknown options", () => {
    const cmd = new LibrarySwitchCommand();
    expect(() => cmd.parse(["--path", "/foo", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new LibrarySwitchCommand();
    expect(() => cmd.parse(["--path", "/foo", "extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls switchLibrary", async () => {
    eagle.setResult("switchLibrary", "ok");
    const cmd = new LibrarySwitchCommand();
    const input = cmd.parse(["--path", "/tmp/lib.library"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("switchLibrary");
    expect(eagle.lastCall()?.args).toEqual(["/tmp/lib.library"]);
  });

  it("produces help text mentioning --path", () => {
    const cmd = new LibrarySwitchCommand();
    const help = cmd.help();
    expect(help).toContain("--path");
    expect(help).toContain("library:switch");
  });
});

// ── library:history ────────────────────────────────────────────

describe("library:history", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new LibraryHistoryCommand();
    expect(cmd.name).toBe("library:history");
    expect(cmd.category).toBe("Library");
  });

  it("parses empty args", () => {
    const cmd = new LibraryHistoryCommand();
    const input = cmd.parse([]);
    expect(input).toEqual({});
  });

  it("rejects unknown options", () => {
    const cmd = new LibraryHistoryCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new LibraryHistoryCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls getLibraryHistory", async () => {
    eagle.setResult("getLibraryHistory", ["/lib1", "/lib2"]);
    const cmd = new LibraryHistoryCommand();
    await cmd.execute(cmd.parse([]), context);
    expect(eagle.lastCall()?.method).toBe("getLibraryHistory");
    expect(JSON.parse(output.lines[0]!)).toEqual(["/lib1", "/lib2"]);
  });

  it("produces help text", () => {
    const cmd = new LibraryHistoryCommand();
    expect(cmd.help()).toContain("library:history");
  });
});
