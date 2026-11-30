import { useEffect } from "react";

import { AppRouter } from "./providers/router";
import { ErrorBoundary } from "./providers/ErrorBoundary";

function App() {
  // The app has been running fine for a while → allow the one-time
  // "new version" auto-reload again (see ErrorBoundary).
  useEffect(() => {
    const id = window.setTimeout(
      () => sessionStorage.removeItem("logomir:chunk-reload"),
      10_000,
    );

    return () => window.clearTimeout(id);
  }, []);

  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}

export default App;
