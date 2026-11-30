import { describe, expect, it } from "vitest";

import { formatPhonePretty, isValidPhone, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each([
    ["+996555123456", "+996555123456"],
    ["+996555 12 34 56", "+996555123456"],
    // pasted full number into a field that already shows "+996"
    ["+996+996 555 12 34 56", "+996555123456"],
    ["+996996555123456", "+996555123456"],
    // local format with the trunk 0
    ["0555123456", "+996555123456"],
    ["+9960555123456", "+996555123456"],
    ["996555123456", "+996555123456"],
    ["555123456", "+996555123456"],
    // backspace into the prefix keeps the prefix intact
    ["+99", "+996"],
    ["+9", "+996"],
    ["", "+996"],
    ["+996", "+996"],
    // operator codes starting with 99x are real numbers, not a country code
    ["+996995123456", "+996995123456"],
    // overflow is capped at 9 digits
    ["+9965551234567", "+996555123456"],
  ])("%s → %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it("produces only valid numbers once 9 digits are entered", () => {
    expect(isValidPhone(normalizePhone("0700 123 456"))).toBe(true);
    expect(isValidPhone(normalizePhone("+996 700"))).toBe(false);
  });
});

describe("formatPhonePretty", () => {
  it("groups digits", () => {
    expect(formatPhonePretty("+996555123456")).toBe("+996 555 123 456");
  });
});
