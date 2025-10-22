import { describe, it, expect } from "vitest";
import { validatePassword } from "../auth";

describe("validatePassword", () => {
  it("returns error if password is empty or whitespace", () => {
    expect(validatePassword("")).toEqual(["Password is required"]);
    expect(validatePassword("   ")).toEqual(["Password is required"]);
  });

  it("requires at least 8 characters", () => {
    const errors = validatePassword("Short1!");
    expect(errors).toContain("Password must be at least 8 characters long");
  });

  it("requires at least one uppercase letter", () => {
    const errors = validatePassword("password1!");
    expect(errors).toContain(
      "Password must include at least one uppercase letter"
    );
  });

  it("requires at least one lowercase letter", () => {
    const errors = validatePassword("PASSWORD1!");
    expect(errors).toContain(
      "Password must include at least one lowercase letter"
    );
  });

  it("requires at least one number", () => {
    const errors = validatePassword("Password!");
    expect(errors).toContain("Password must include at least one number");
  });

  it("requires at least one special character", () => {
    const errors = validatePassword("Password1");
    expect(errors).toContain(
      "Password must include at least one special character"
    );
  });

  it("returns multiple errors for a completely invalid password", () => {
    const errors = validatePassword("weak");
    expect(errors).toContain("Password must be at least 8 characters long");
    expect(errors).toContain(
      "Password must include at least one uppercase letter"
    );
    expect(errors).toContain("Password must include at least one number");
    expect(errors).toContain(
      "Password must include at least one special character"
    );
  });

  it("returns an empty array for a valid password", () => {
    const errors = validatePassword("StrongPass1!");
    expect(errors).toEqual([]);
  });
});
