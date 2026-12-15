import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { GOOGLE_STATUS_KEY } from "./useGoogleStatus";

const ERROR_KEYS: Record<string, string> = {
  cancelled: "settings.googleLinkCancelled",
  expired: "settings.googleLinkExpired",
  failed: "settings.googleLinkFailed",
};

// One id for every outcome: StrictMode runs the effect twice in dev, and a
// second toast with the same id replaces the first instead of stacking.
const TOAST_ID = "google-link-result";

/**
 * After Google, the backend redirects back to Settings with
 * `?google=connected` or `?google=error&reason=cancelled|expired|failed`.
 * Shows the outcome once, cleans the address (so F5 and «back» stay quiet)
 * and refreshes the «Подключён: email» badge. `highlight` turns on when a
 * result arrived, so the page can scroll to the Google block.
 */
export const useGoogleLinkResult = () => {
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [highlight, setHighlight] = useState(false);
  const result = params.get("google");

  useEffect(() => {
    if (!result) return;
    const reason = params.get("reason") ?? "failed";

    const next = new URLSearchParams(params);

    next.delete("google");
    next.delete("reason");
    setParams(next, { replace: true });
    setHighlight(true);

    if (result === "connected") {
      toast.success(t("settings.googleLinkSuccess"), { id: TOAST_ID });
      queryClient.invalidateQueries({ queryKey: GOOGLE_STATUS_KEY });
    } else if (reason === "cancelled") {
      // Neutral: the person changed their mind.
      toast(t(ERROR_KEYS.cancelled), { id: TOAST_ID });
    } else {
      toast.error(t(ERROR_KEYS[reason] ?? ERROR_KEYS.failed), {
        id: TOAST_ID,
      });
    }
    // Only `result` on purpose: cleaning the address must not re-run it.
  }, [result]);

  const clearHighlight = useCallback(() => setHighlight(false), []);

  return { highlight, clearHighlight };
};
