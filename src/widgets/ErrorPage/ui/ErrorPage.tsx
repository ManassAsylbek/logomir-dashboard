import type { ReactNode } from "react";

import { cn } from "@heroui/theme";
import { ArrowLeft, House, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getAccessToken } from "@/shared/api/axios";
import { getRememberedRole } from "@/shared/lib/session";
import { useDocumentTitle } from "@/shared/lib/useDocumentTitle";
import { AccentIcon, Btn, SURFACE } from "@/shared/ui/kit";

interface ErrorPageProps {
  variant?: "crash" | "notFound";
  /** Inside the admin layout (keeps the sidebar), not full screen. */
  embedded?: boolean;
  /** The caught error, for the chunk-load hint and dev details. */
  error?: unknown;
  /** "Try again" for a page-level boundary (re-renders the page). */
  onRetry?: () => void;
  /** Override texts (e.g. "Ученик не найден"). */
  title?: ReactNode;
  text?: ReactNode;
  /** Where "На главную" leads; defaults to the user's home by role. */
  homeHref?: string;
  /** Label for that button when it doesn't lead home (e.g. "К списку"). */
  homeLabel?: ReactNode;
}

/** After a deploy, old lazy chunks no longer exist on the server. */
export const isChunkLoadError = (error: unknown) => {
  const msg = String((error as Error)?.message ?? error ?? "");

  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk \d+ failed/i.test(
    msg,
  );
};

/** Staff → dashboard, student → cabinet, guest → landing. */
export const getHomeHref = () => {
  if (!getAccessToken()) return "/";

  return getRememberedRole() === "student" ? "/lessons" : "/dashboard";
};

/**
 * Error screen for unknown routes (404) and for crashes caught by an
 * ErrorBoundary. Uses plain <a>/history so it works even if the router tree
 * is what failed.
 */
export const ErrorPage = ({
  variant = "crash",
  embedded = false,
  error,
  onRetry,
  title,
  text,
  homeHref,
  homeLabel,
}: ErrorPageProps) => {
  const { t } = useTranslation();
  const isNotFound = variant === "notFound";

  useDocumentTitle(
    isNotFound ? t("errors.notFoundTitle") : t("errors.crashTitle"),
  );
  const isChunk = !isNotFound && isChunkLoadError(error);
  const home = homeHref ?? getHomeHref();
  const canGoBack = typeof window !== "undefined" && window.history.length > 1;
  const path = typeof window !== "undefined" ? window.location.pathname : "";

  const heading =
    title ??
    (isNotFound
      ? t("errors.notFoundTitle")
      : isChunk
        ? t("errors.updateTitle")
        : t("errors.crashTitle"));
  const description =
    text ??
    (isNotFound
      ? t("errors.notFoundText")
      : isChunk
        ? t("errors.updateText")
        : t("errors.crashText"));

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden px-4",
        embedded ? "min-h-[60vh] py-8" : "min-h-screen bg-canvas py-10",
      )}
      role={isNotFound ? undefined : "alert"}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-100/60 blur-3xl"
      />

      <div
        className={cn(
          SURFACE,
          "relative flex w-full max-w-md animate-fade-up flex-col items-center gap-6 px-6 py-10 text-center sm:px-10",
        )}
      >
        {!embedded && (
          <a
            aria-label="Логомир"
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-light"
            href={home}
          >
            <img
              alt=""
              className="h-11 w-11 object-contain"
              height={44}
              src="/logo-dolphin.png"
              width={44}
            />
          </a>
        )}

        <div className="text-7xl font-black leading-none tracking-tight text-brand-100 tabular-nums">
          {isNotFound ? "404" : t("errors.oops")}
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {heading}
          </h1>
          <p className="text-sm text-gray-500">{description}</p>
          {isNotFound && path && path !== "/" && (
            <code className="mt-1 max-w-full truncate rounded-lg bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-600">
              {path}
            </code>
          )}
          {import.meta.env.DEV && !isNotFound && error != null && (
            <details className="mt-2 w-full text-left">
              <summary className="cursor-pointer text-xs text-gray-400">
                {t("errors.details")}
              </summary>
              <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-[11px] text-rose-600">
                {String(
                  (error as Error)?.stack ?? (error as Error)?.message ?? error,
                )}
              </pre>
            </details>
          )}
        </div>

        <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          {canGoBack && (
            <Btn
              startContent={<ArrowLeft size={16} />}
              tone="outline"
              onPress={() => window.history.back()}
            >
              {t("errors.back")}
            </Btn>
          )}

          {isNotFound || !onRetry ? (
            <Btn
              as="a"
              endContent={
                <AccentIcon>
                  <House size={14} />
                </AccentIcon>
              }
              href={home}
              tone={isNotFound ? "dark" : "outline"}
            >
              {homeLabel ?? t("errors.toHome")}
            </Btn>
          ) : (
            <Btn
              as="a"
              href={home}
              startContent={<House size={16} />}
              tone="outline"
            >
              {homeLabel ?? t("errors.toHome")}
            </Btn>
          )}

          {!isNotFound && (
            <Btn
              endContent={
                <AccentIcon>
                  <RotateCcw size={14} />
                </AccentIcon>
              }
              tone="dark"
              onPress={() =>
                onRetry && !isChunk ? onRetry() : window.location.reload()
              }
            >
              {onRetry && !isChunk ? t("errors.retry") : t("errors.reload")}
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
};
