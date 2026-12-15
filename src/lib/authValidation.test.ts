import { describe, it, expect } from "vitest";
import { validateAuthEmail, validateAuthPassword } from "./authValidation";

describe("Auth Input Validation", () => {
  it("accepts proper email domains (gmail, outlook, hotmail, yahoo, custom domains)", () => {
    expect(validateAuthEmail("aryan@gmail.com")).toBeNull();
    expect(validateAuthEmail("aryan@outlook.com")).toBeNull();
    expect(validateAuthEmail("aryan@hotmail.com")).toBeNull();
    expect(validateAuthEmail("aryan@yahoo.com")).toBeNull();
    expect(validateAuthEmail("founder@startup.in")).toBeNull();
  });

  it("rejects malformed emails like aryan@.com and typos", () => {
    expect(validateAuthEmail("aryan@.com")).not.toBeNull();
    expect(validateAuthEmail("aryan@gmail")).not.toBeNull();
    expect(validateAuthEmail("aryan@gmail..com")).not.toBeNull();
    expect(validateAuthEmail("aryan@a.com")).not.toBeNull();
    expect(validateAuthEmail("aryan@gmial.com")).toContain("gmail.com");
    expect(validateAuthEmail("aryan@test.com")).not.toBeNull();
  });

  it("enforces minimum 8-character password requirement", () => {
    expect(validateAuthPassword("1234567")).toContain("at least 8 characters");
    expect(validateAuthPassword("12345678")).toBeNull();
  });
});
