import { useLayoutEffect } from "react";

/**
 * The cabinet is blue for a boy and pink for a girl, as in the app. The colours
 * are CSS variables of <html data-kid="girl"> (globals.css), so dialogs get
 * them too. Leaving the page puts the blue ones back.
 */
export const useKidTheme = (gender?: string | null) => {
  const isGirl = gender?.toLowerCase() === "female";

  useLayoutEffect(() => {
    if (!isGirl) return;
    const root = document.documentElement;

    root.dataset.kid = "girl";

    return () => {
      delete root.dataset.kid;
    };
  }, [isGirl]);

  return isGirl;
};
