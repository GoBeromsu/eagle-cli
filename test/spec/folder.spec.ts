import { describe, it, expect, beforeEach } from "vitest";
import { BufferOutput, FakeEaglePort } from "./helpers.js";
import type { CommandContext } from "../../src/commands/types.js";
import { FolderListCommand } from "../../src/commands/folderListCommand.js";
import { FolderRecentCommand } from "../../src/commands/folderRecentCommand.js";
import { FolderCreateCommand } from "../../src/commands/folderCreateCommand.js";
import { FolderRenameCommand } from "../../src/commands/folderRenameCommand.js";
import { FolderUpdateCommand } from "../../src/commands/folderUpdateCommand.js";

// ── folder:list ────────────────────────────────────────────────

describe("folder:list", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new FolderListCommand();
    expect(cmd.name).toBe("folder:list");
    expect(cmd.category).toBe("Folder");
  });

  it("parses empty args", () => {
    const cmd = new FolderListCommand();
    expect(cmd.parse([])).toEqual({});
  });

  it("rejects unknown options", () => {
    const cmd = new FolderListCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new FolderListCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls listFolders", async () => {
    eagle.setResult("listFolders", [{ id: "F1", name: "Art" }]);
    const cmd = new FolderListCommand();
    await cmd.execute(cmd.parse([]), context);
    expect(eagle.lastCall()?.method).toBe("listFolders");
    const parsed = JSON.parse(output.lines[0]!);
    expect(parsed).toEqual([{ id: "F1", name: "Art" }]);
  });

  it("produces help text", () => {
    const cmd = new FolderListCommand();
    expect(cmd.help()).toContain("folder:list");
  });
});

// ── folder:recent ──────────────────────────────────────────────

describe("folder:recent", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new FolderRecentCommand();
    expect(cmd.name).toBe("folder:recent");
    expect(cmd.category).toBe("Folder");
  });

  it("parses empty args", () => {
    const cmd = new FolderRecentCommand();
    expect(cmd.parse([])).toEqual({});
  });

  it("rejects unknown options", () => {
    const cmd = new FolderRecentCommand();
    expect(() => cmd.parse(["--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new FolderRecentCommand();
    expect(() => cmd.parse(["extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls listRecentFolders", async () => {
    eagle.setResult("listRecentFolders", [{ id: "R1" }]);
    const cmd = new FolderRecentCommand();
    await cmd.execute(cmd.parse([]), context);
    expect(eagle.lastCall()?.method).toBe("listRecentFolders");
    expect(JSON.parse(output.lines[0]!)).toEqual([{ id: "R1" }]);
  });

  it("produces help text", () => {
    const cmd = new FolderRecentCommand();
    expect(cmd.help()).toContain("folder:recent");
  });
});

// ── folder:create ──────────────────────────────────────────────

describe("folder:create", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new FolderCreateCommand();
    expect(cmd.name).toBe("folder:create");
    expect(cmd.category).toBe("Folder");
  });

  it("parses --name", () => {
    const cmd = new FolderCreateCommand();
    const input = cmd.parse(["--name", "NewFolder"]);
    expect(input).toEqual({ folderName: "NewFolder", parent: undefined });
  });

  it("parses --name and --parent", () => {
    const cmd = new FolderCreateCommand();
    const input = cmd.parse(["--name", "Sub", "--parent", "KFOLD1"]);
    expect(input).toEqual({ folderName: "Sub", parent: "KFOLD1" });
  });

  it("throws when --name is missing", () => {
    const cmd = new FolderCreateCommand();
    expect(() => cmd.parse([])).toThrow(/--name is required/);
  });

  it("throws when --name has no value", () => {
    const cmd = new FolderCreateCommand();
    expect(() => cmd.parse(["--name"])).toThrow(/requires a value/);
  });

  it("rejects unknown options", () => {
    const cmd = new FolderCreateCommand();
    expect(() => cmd.parse(["--name", "X", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new FolderCreateCommand();
    expect(() => cmd.parse(["--name", "X", "extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls createFolder", async () => {
    eagle.setResult("createFolder", { id: "NEW1" });
    const cmd = new FolderCreateCommand();
    const input = cmd.parse(["--name", "Art"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("createFolder");
    expect(eagle.lastCall()?.args).toEqual(["Art", undefined]);
  });

  it("executes with parent and calls createFolder", async () => {
    eagle.setResult("createFolder", { id: "NEW2" });
    const cmd = new FolderCreateCommand();
    const input = cmd.parse(["--name", "Sub", "--parent", "P1"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual(["Sub", "P1"]);
  });

  it("produces help text mentioning --name and --parent", () => {
    const cmd = new FolderCreateCommand();
    const help = cmd.help();
    expect(help).toContain("--name");
    expect(help).toContain("--parent");
  });
});

// ── folder:rename ──────────────────────────────────────────────

describe("folder:rename", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new FolderRenameCommand();
    expect(cmd.name).toBe("folder:rename");
    expect(cmd.category).toBe("Folder");
  });

  it("parses --id and --name", () => {
    const cmd = new FolderRenameCommand();
    const input = cmd.parse(["--id", "F1", "--name", "Renamed"]);
    expect(input).toEqual({ folderId: "F1", newName: "Renamed" });
  });

  it("throws when --id is missing", () => {
    const cmd = new FolderRenameCommand();
    expect(() => cmd.parse(["--name", "X"])).toThrow(/--id is required/);
  });

  it("throws when --name is missing", () => {
    const cmd = new FolderRenameCommand();
    expect(() => cmd.parse(["--id", "F1"])).toThrow(/--name is required/);
  });

  it("throws when --id has no value", () => {
    const cmd = new FolderRenameCommand();
    expect(() => cmd.parse(["--id", "--name", "X"])).toThrow(/requires a value/);
  });

  it("rejects unknown options", () => {
    const cmd = new FolderRenameCommand();
    expect(() => cmd.parse(["--id", "F1", "--name", "X", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new FolderRenameCommand();
    expect(() => cmd.parse(["--id", "F1", "--name", "X", "extra"])).toThrow(
      /does not accept positional/
    );
  });

  it("executes and calls renameFolder", async () => {
    eagle.setResult("renameFolder", "ok");
    const cmd = new FolderRenameCommand();
    const input = cmd.parse(["--id", "F1", "--name", "New Name"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("renameFolder");
    expect(eagle.lastCall()?.args).toEqual(["F1", "New Name"]);
  });

  it("produces help text", () => {
    const cmd = new FolderRenameCommand();
    const help = cmd.help();
    expect(help).toContain("--id");
    expect(help).toContain("--name");
  });
});

// ── folder:update ──────────────────────────────────────────────

describe("folder:update", () => {
  let output: BufferOutput;
  let eagle: FakeEaglePort;
  let context: CommandContext;

  beforeEach(() => {
    output = new BufferOutput();
    eagle = new FakeEaglePort();
    context = { output, eagle, config: { baseUrl: "http://localhost:41595" } };
  });

  it("has correct metadata", () => {
    const cmd = new FolderUpdateCommand();
    expect(cmd.name).toBe("folder:update");
    expect(cmd.category).toBe("Folder");
  });

  it("parses --id only (minimum)", () => {
    const cmd = new FolderUpdateCommand();
    const input = cmd.parse(["--id", "F1"]);
    expect(input).toEqual({
      folderId: "F1",
      newName: undefined,
      newDescription: undefined,
      newColor: undefined,
    });
  });

  it("parses all optional fields", () => {
    const cmd = new FolderUpdateCommand();
    const input = cmd.parse([
      "--id", "F1",
      "--name", "Updated",
      "--description", "A description",
      "--color", "red",
    ]);
    expect(input).toEqual({
      folderId: "F1",
      newName: "Updated",
      newDescription: "A description",
      newColor: "red",
    });
  });

  it("throws when --id is missing", () => {
    const cmd = new FolderUpdateCommand();
    expect(() => cmd.parse(["--name", "X"])).toThrow(/--id is required/);
  });

  it("rejects unknown options", () => {
    const cmd = new FolderUpdateCommand();
    expect(() => cmd.parse(["--id", "F1", "--bogus"])).toThrow(/Unknown option/);
  });

  it("rejects positional arguments", () => {
    const cmd = new FolderUpdateCommand();
    expect(() => cmd.parse(["--id", "F1", "extra"])).toThrow(/does not accept positional/);
  });

  it("executes and calls updateFolder with all args", async () => {
    eagle.setResult("updateFolder", "ok");
    const cmd = new FolderUpdateCommand();
    const input = cmd.parse(["--id", "F1", "--name", "N", "--description", "D", "--color", "C"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.method).toBe("updateFolder");
    expect(eagle.lastCall()?.args).toEqual(["F1", "N", "D", "C"]);
  });

  it("executes with partial args", async () => {
    eagle.setResult("updateFolder", "ok");
    const cmd = new FolderUpdateCommand();
    const input = cmd.parse(["--id", "F1", "--color", "blue"]);
    await cmd.execute(input, context);
    expect(eagle.lastCall()?.args).toEqual(["F1", undefined, undefined, "blue"]);
  });

  it("produces help text", () => {
    const cmd = new FolderUpdateCommand();
    const help = cmd.help();
    expect(help).toContain("--id");
    expect(help).toContain("--name");
    expect(help).toContain("--description");
    expect(help).toContain("--color");
  });
});
