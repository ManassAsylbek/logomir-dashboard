import type { ReactNode } from "react";

import { useLocation } from "react-router-dom";

import ErrorBoundary from "./ErrorBoundary";

/**
 * Page-level boundary: a crash in one page shows the error inside the layout
 * (sidebar keeps working) and is cleared as soon as the user navigates away.
 */
export const RouteErrorBoundary = ({
  children,
  embedded = true,
}: {
  children: ReactNode;
  embedded?: boolean;
}) => {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary embedded={embedded} resetKey={pathname}>
      {children}
    </ErrorBoundary>
  );
};
