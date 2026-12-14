"use client";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { toast } from "react-hot-toast";

import i18n from "@/shared/config/i18n";

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status;

/** 403 as a toast with the server's reason, never as a broken page. */
const toastForbidden = (error: unknown) => {
  const detail = (error as { response?: { data?: { detail?: unknown } } })
    ?.response?.data?.detail;

  toast.error(
    typeof detail === "string" && detail ? detail : i18n.t("access.forbidden"),
    // One toast for a burst of refused requests.
    { id: "forbidden" },
  );
};

const TanStackProvider = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            if (statusOf(error) === 403) toastForbidden(error);
          },
        }),
        mutationCache: new MutationCache({
          // Hooks with their own onError already show a message.
          onError: (error, _vars, _ctx, mutation) => {
            if (statusOf(error) === 403 && !mutation.options.onError) {
              toastForbidden(error);
            }
          },
        }),
        defaultOptions: {
          queries: {
            // Retrying won't change "no access" or "not found".
            retry: (count, error) =>
              ![401, 403, 404].includes(statusOf(error) ?? 0) && count < 2,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* <ReactQueryDevtools initialIsOpen={false}/> */}
    </QueryClientProvider>
  );
};

export default TanStackProvider;
