/**
 * Server answers of the Google sign-in flow, mapped to what the modal does
 * next. Errors look like {"detail", "code"}; field errors {"<field>": [..]}.
 */

export type SocialField =
  | "username"
  | "full_name"
  | "age"
  | "gender"
  | "password";

export type SocialOutcome =
  /** The number belongs to an unverified account: confirm it by SMS. */
  | { kind: "otp_required"; message?: string }
  /** The number belongs to a client with a password: offer to link. */
  | { kind: "can_link" }
  /** signup_token is over an hour old: start with Google again. */
  | { kind: "restart"; message: string }
  /** Highlight form fields. */
  | { kind: "fields"; errors: Partial<Record<SocialField, string>> }
  /** Show one message. */
  | { kind: "message"; message: string };

type Translate = (key: string, fallback: string) => string;

const FIELDS: SocialField[] = [
  "username",
  "full_name",
  "age",
  "gender",
  "password",
];

const first = (v: unknown): string =>
  Array.isArray(v) ? String(v[0] ?? "") : typeof v === "string" ? v : "";

export const readSocialError = (
  error: unknown,
  t: Translate,
): SocialOutcome => {
  const res = (error as { response?: { status?: number; data?: unknown } })
    ?.response;
  const status = res?.status;
  const data = (res?.data ?? {}) as Record<string, unknown>;
  const code = typeof data.code === "string" ? data.code : "";
  const detail = first(data.detail);

  if (!res) {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.network",
        "Нет связи с сервером. Проверьте интернет",
      ),
    };
  }
  if (status === 429) {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.tooMany",
        "Слишком много попыток, попробуйте позже",
      ),
    };
  }
  if (code === "otp_required") return { kind: "otp_required", message: detail };
  if (code === "user_exists" && data.can_link) return { kind: "can_link" };
  if (code === "signup_token_expired" || code === "signup_token_invalid") {
    return {
      kind: "restart",
      message: t(
        "landing.google.errors.expired",
        "Прошло слишком много времени. Войдите через Google ещё раз",
      ),
    };
  }
  if (code === "social_already_linked") {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.alreadyLinked",
        "К этому номеру уже привязан другой Google-аккаунт",
      ),
    };
  }
  if (code === "account_disabled") {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.disabled",
        "Аккаунт отключён. Обратитесь в центр",
      ),
    };
  }
  if (code === "permission_denied" || (status === 403 && !code)) {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.staff",
        "Это номер сотрудника. Сотрудники входят по логину и паролю",
      ),
    };
  }
  if (code === "social_token_invalid") {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.token",
        "Не удалось войти через Google, попробуйте ещё раз",
      ),
    };
  }
  if (
    status === 503 ||
    code === "social_not_configured" ||
    code === "social_unavailable"
  ) {
    return {
      kind: "message",
      message: t(
        "landing.google.errors.unavailable",
        "Вход через Google временно недоступен",
      ),
    };
  }

  const errors: Partial<Record<SocialField, string>> = {};

  for (const field of FIELDS) {
    const msg = first(data[field]);

    if (msg) errors[field] = msg;
  }
  if (Object.keys(errors).length) return { kind: "fields", errors };

  return {
    kind: "message",
    message:
      detail ||
      t("landing.google.errors.generic", "Не получилось. Попробуйте ещё раз"),
  };
};

/** One line for a banner, whatever the outcome. */
export const socialMessage = (outcome: SocialOutcome, t: Translate): string => {
  switch (outcome.kind) {
    case "message":
    case "restart":
      return outcome.message;
    case "fields":
      return Object.values(outcome.errors).filter(Boolean).join(". ");
    default:
      return t(
        "landing.google.errors.generic",
        "Не получилось. Попробуйте ещё раз",
      );
  }
};
