// utils/formatDjangoError.ts

const prettifyField = (field: string): string => {
  if (field === "non_field_errors") return "";

  return field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

export const formatDjangoError = (errorData: unknown): string => {
  if (!errorData || typeof errorData !== "object") {
    return "Неизвестная ошибка сервера";
  }

  const formatEntry = (key: string, value: any): string => {
    const field = prettifyField(key);

    if (Array.isArray(value)) {
      return field ? `${field}: ${value.join(", ")}` : value.join(", ");
    }

    if (typeof value === "string") {
      return field ? `${field}: ${value}` : value;
    }

    if (typeof value === "object" && value !== null) {
      return Object.entries(value)
        .map(([nestedKey, nestedValue]) =>
          formatEntry(`${key}.${nestedKey}`, nestedValue)
        )
        .join("\n");
    }

    return field ? `${field}: Ошибка` : "Ошибка";
  };

  const entries = Object.entries(errorData as Record<string, any>);

  return entries.map(([key, value]) => formatEntry(key, value)).join("\n");
};

/**
 * Human-readable message from any axios/DRF error: `detail`, field errors
 * ("Phone: already exists") or the fallback. Use this instead of reading only
 * `detail`, which silently drops DRF field validation messages.
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const data = (error as any)?.response?.data;

  if (!data || typeof data !== "object") return fallback;
  if (typeof data.detail === "string") return data.detail;

  const formatted = formatDjangoError(data).trim();

  return formatted || fallback;
};
