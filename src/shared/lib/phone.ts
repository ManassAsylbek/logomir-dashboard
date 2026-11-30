/**
 * Phone helpers for KGZ (+996) numbers.
 *
 * The UI everywhere should:
 *  - keep the +996 prefix locked at the start;
 *  - allow only 9 digits after it (operator code + subscriber number);
 *  - validate before submit via isValidPhone().
 */

export const PHONE_COUNTRY_CODE = "+996";

/**
 * Force any user-typed string into a normalized +996XXXXXXXXX form.
 *
 * Handles the ways people actually type/paste numbers into a field that
 * already shows "+996":
 *  - "+996" + "555123456"            → +996555123456
 *  - "+996" + pasted "+996 555 12 34 56" → +996555123456 (no doubled code)
 *  - local format "0555 12 34 56"     → +996555123456 (trunk "0" dropped)
 *  - "996555123456" / "555123456"     → +996555123456
 *  - Backspace over the prefix ("+99") → +996 (prefix stays, no "+99699")
 *
 * The tail is capped at 9 digits (operator code + subscriber number).
 */
export const normalizePhone = (raw: string): string => {
  const value = (raw ?? "").trim();
  let tail: string;

  if (value.startsWith(PHONE_COUNTRY_CODE)) {
    // Everything after the locked prefix is what the user typed/pasted.
    tail = value.slice(PHONE_COUNTRY_CODE.length).replace(/\D/g, "");
  } else {
    const digits = value.replace(/\D/g, "");

    // A partially deleted prefix ("+99", "9") — the user erased into it.
    if (digits.length < 4 && "996".startsWith(digits)) return PHONE_COUNTRY_CODE;
    tail = digits;
  }

  // A pasted full international number: 996 + 9 digits.
  if (tail.length > 9 && tail.startsWith("996")) tail = tail.slice(3);
  // Local format with the trunk prefix: 0 + 9 digits.
  if (tail.startsWith("0")) tail = tail.replace(/^0+/, "");

  return PHONE_COUNTRY_CODE + tail.slice(0, 9);
};

/** True only when the value is a full KGZ phone: +996 + exactly 9 digits. */
export const isValidPhone = (value: string): boolean =>
  /^\+996\d{9}$/.test(value);

/** Cosmetic formatter: "+996 700 123 456". */
export const formatPhonePretty = (value: string): string => {
  const normalized = normalizePhone(value);
  const tail = normalized.slice(4);
  const parts = [tail.slice(0, 3), tail.slice(3, 6), tail.slice(6, 9)].filter(
    Boolean,
  );

  return parts.length ? `${PHONE_COUNTRY_CODE} ${parts.join(" ")}` : PHONE_COUNTRY_CODE;
};

/** Pretty phone for display; leaves non-phone strings (e.g. a login) as is. */
export const displayPhone = (value?: string | null): string => {
  if (!value) return "";
  const digits = value.replace(/\D/g, "");

  return digits.length >= 9 ? formatPhonePretty(value) : value;
};
