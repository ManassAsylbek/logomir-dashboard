/** Form fields the server can complain about (`description` → `decription`). */
export type NewsErrorField = "name" | "decription";

export interface NewsError {
  /** Messages to show under the form fields. */
  fields: Partial<Record<NewsErrorField, string>>;
  /** Message for a toast; null when everything is shown under the fields. */
  message: string | null;
}

const FIELD_OF: Record<string, NewsErrorField> = {
  name: "name",
  description: "decription",
  decription: "decription",
};

/** Not form fields: the common text and the machine-readable code. */
const SERVICE_KEYS = ["detail", "code"];

const toText = (value: unknown): string =>
  Array.isArray(value)
    ? value.map(toText).filter(Boolean).join(" ")
    : typeof value === "string"
      ? value
      : "";

/**
 * Splits a create/update news error into field messages and a toast.
 * 400 empty_request comes with `detail` only; validation errors come both in
 * `detail` and under `name` / `description`.
 */
export const parseNewsError = (error: unknown, fallback: string): NewsError => {
  const data = (error as { response?: { data?: unknown } })?.response?.data;

  if (!data || typeof data !== "object") {
    return { fields: {}, message: fallback };
  }

  const fields: NewsError["fields"] = {};
  const others: string[] = [];

  Object.entries(data).forEach(([key, value]) => {
    const text = toText(value);

    if (!text || SERVICE_KEYS.includes(key)) return;
    if (FIELD_OF[key]) fields[FIELD_OF[key]] = text;
    else others.push(text);
  });

  if (Object.keys(fields).length) {
    return { fields, message: others.join(" ") || null };
  }

  const detail = toText((data as { detail?: unknown }).detail);

  return { fields, message: detail || others.join(" ") || fallback };
};
