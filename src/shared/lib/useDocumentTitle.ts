import { useEffect } from "react";

/** Sets "<title> · Логомир" while the component is mounted. */
export const useDocumentTitle = (title?: string | null) => {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;

    document.title = `${title} · Логомир`;

    return () => {
      document.title = previous;
    };
  }, [title]);
};
