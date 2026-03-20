import { describe, it, expect } from "vitest";
import {
  AppError,
  ValidationError,
  NotFoundError,
  ConflictError,
  ExternalToolError,
  ConnectionError,
  toExitCode,
  toErrorMessage,
} from "../src/application/errors.js";

// ── Error hierarchy ────────────────────────────────────────────

describe("AppError", () => {
  it("stores code and exitCode", () => {
    const err = new AppError("boom", "CUSTOM", 99);
    expect(err.message).toBe("boom");
    expect(err.code).toBe("CUSTOM");
    expect(err.exitCode).toBe(99);
    expect(err.name).toBe("AppError");
    expect(err).toBeInstanceOf(Error);
  });
});

describe("ValidationError", () => {
  it("has code VALIDATION_ERROR and exit 2", () => {
    const err = new ValidationError("bad input");
    expect(err.message).toBe("bad input");
    expect(err.code).toBe("VALIDATION_ERROR");
    expect(err.exitCode).toBe(2);
    expect(err.name).toBe("ValidationError");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("NotFoundError", () => {
  it("has code NOT_FOUND and exit 3", () => {
    const err = new NotFoundError("missing");
    expect(err.message).toBe("missing");
    expect(err.code).toBe("NOT_FOUND");
    expect(err.exitCode).toBe(3);
    expect(err.name).toBe("NotFoundError");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("ConflictError", () => {
  it("has code CONFLICT and exit 4", () => {
    const err = new ConflictError("duplicate");
    expect(err.message).toBe("duplicate");
    expect(err.code).toBe("CONFLICT");
    expect(err.exitCode).toBe(4);
    expect(err.name).toBe("ConflictError");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("ExternalToolError", () => {
  it("has code EXTERNAL_TOOL_ERROR and exit 5", () => {
    const err = new ExternalToolError("tool broke");
    expect(err.message).toBe("tool broke");
    expect(err.code).toBe("EXTERNAL_TOOL_ERROR");
    expect(err.exitCode).toBe(5);
    expect(err.name).toBe("ExternalToolError");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("ConnectionError", () => {
  it("has code CONNECTION_ERROR and exit 6", () => {
    const err = new ConnectionError("offline");
    expect(err.message).toBe("offline");
    expect(err.code).toBe("CONNECTION_ERROR");
    expect(err.exitCode).toBe(6);
    expect(err.name).toBe("ConnectionError");
    expect(err).toBeInstanceOf(AppError);
  });
});

// ── Helper functions ───────────────────────────────────────────

describe("toExitCode", () => {
  it("returns exitCode for AppError subclasses", () => {
    expect(toExitCode(new ValidationError("x"))).toBe(2);
    expect(toExitCode(new NotFoundError("x"))).toBe(3);
    expect(toExitCode(new ConflictError("x"))).toBe(4);
    expect(toExitCode(new ExternalToolError("x"))).toBe(5);
    expect(toExitCode(new ConnectionError("x"))).toBe(6);
  });

  it("returns 1 for plain Error", () => {
    expect(toExitCode(new Error("oops"))).toBe(1);
  });

  it("returns 1 for non-Error values", () => {
    expect(toExitCode("string error")).toBe(1);
    expect(toExitCode(42)).toBe(1);
    expect(toExitCode(null)).toBe(1);
    expect(toExitCode(undefined)).toBe(1);
  });
});

describe("toErrorMessage", () => {
  it("returns message for Error instances", () => {
    expect(toErrorMessage(new Error("hello"))).toBe("hello");
    expect(toErrorMessage(new ValidationError("bad"))).toBe("bad");
  });

  it("converts non-Error values to string", () => {
    expect(toErrorMessage("oops")).toBe("oops");
    expect(toErrorMessage(42)).toBe("42");
    expect(toErrorMessage(null)).toBe("null");
    expect(toErrorMessage(undefined)).toBe("undefined");
  });
});
