import { cn } from "@heroui/theme";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { GOOGLE_CLIENT_ID } from "@/shared/config/api";

/** The bits of Google Identity Services this button uses. */
interface GoogleId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    ux_mode?: "popup" | "redirect";
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    context?: "signin" | "signup" | "use";
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

const GIS_SRC = "https://accounts.google.com/gsi/client";

let gisLoading: Promise<GoogleId> | null = null;
/** GIS is initialised once per page; the mounted button takes the callback. */
let initialized = false;
let onCredentialCurrent: ((credential: string) => void) | null = null;

const loadGis = (): Promise<GoogleId> => {
  const ready = window.google?.accounts?.id;

  if (ready) return Promise.resolve(ready);

  gisLoading ??= new Promise<GoogleId>((resolve, reject) => {
    const script = document.createElement("script");

    script.src = GIS_SRC;
    script.async = true;
    script.onload = () => {
      const id = window.google?.accounts?.id;

      if (id) resolve(id);
      else reject(new Error("Google Identity Services did not load"));
    };
    script.onerror = () => {
      gisLoading = null;
      script.remove();
      reject(new Error("Google Identity Services did not load"));
    };
    document.head.appendChild(script);
  });

  return gisLoading;
};

interface GoogleSignInButtonProps {
  /** Receives the ID token (JWT) — the only thing the server accepts. */
  onCredential: (credential: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * "Sign in with Google" via Google Identity Services. Gives an ID token
 * (`credential`), not an access token or code: the server takes only that.
 */
export function GoogleSignInButton({
  onCredential,
  disabled,
  className,
}: GoogleSignInButtonProps) {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  onCredentialCurrent = onCredential;

  useEffect(() => {
    let cancelled = false;

    loadGis()
      .then((gis) => {
        const host = hostRef.current;

        if (cancelled || !host) return;
        if (!initialized) {
          gis.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: ({ credential }) => {
              if (credential) onCredentialCurrent?.(credential);
            },
            ux_mode: "popup",
            auto_select: false,
            cancel_on_tap_outside: true,
            context: "signin",
          });
          initialized = true;
        }
        // Same width as the "Войти" button (GIS allows 200–400px).
        const width = Math.round(
          Math.min(400, Math.max(200, host.parentElement?.offsetWidth ?? 320)),
        );

        host.replaceChildren();
        gis.renderButton(host, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin_with",
          logo_alignment: "center",
          locale: "ru",
          width,
        });
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "error") {
    return (
      <p className={cn("text-center text-sm text-gray-500", className)}>
        {t(
          "landing.google.unavailable",
          "Вход через Google сейчас недоступен. Обновите страницу или войдите по логину",
        )}
      </p>
    );
  }

  return (
    <div
      aria-busy={state === "loading" || disabled}
      className={cn(
        "relative flex min-h-11 w-full justify-center transition-opacity",
        disabled && "pointer-events-none opacity-60",
        className,
      )}
    >
      {state === "loading" && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-11 animate-pulse rounded-full bg-gray-100"
        />
      )}
      <div ref={hostRef} className="flex justify-center" />
    </div>
  );
}
