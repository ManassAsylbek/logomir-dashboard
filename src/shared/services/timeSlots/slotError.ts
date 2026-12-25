export interface SlotError {
  /** Field name → message, to show under the form field. */
  fields: Record<string, string>;
  /** Text for a toast. */
  message: string;
}

const toText = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return Array.from(new Set(value.map(toText).filter(Boolean))).join(" ");
  }
  if (value && typeof value === "object") {
    return toText(Object.values(value));
  }

  return "";
};

/** The toast text is always in `detail`; field errors come next to it. */
export const parseSlotError = (error: unknown, fallback: string): SlotError => {
  const data = (error as { response?: { data?: unknown } } | null)?.response
    ?.data;

  if (!data || typeof data !== "object") {
    return { fields: {}, message: fallback };
  }

  const fields = Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => key !== "detail" && key !== "code")
      .map(([key, value]) => [key, toText(value)])
      .filter(([, text]) => text),
  );

  return {
    fields,
    message:
      toText((data as { detail?: unknown }).detail) ||
      Object.values(fields).join(" ") ||
      fallback,
  };
};
