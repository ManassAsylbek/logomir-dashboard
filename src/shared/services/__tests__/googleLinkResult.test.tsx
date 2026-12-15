import type { ReactNode } from "react";

import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";

vi.mock("react-hot-toast", () => {
  const toast = Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() });

  return { toast, default: toast };
});
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { toast } from "react-hot-toast";

import { useGoogleLinkResult } from "@/shared/services/google/useGoogleLinkResult";

const setup = (url: string) => {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    </QueryClientProvider>
  );
  const view = renderHook(
    () => ({ link: useGoogleLinkResult(), location: useLocation() }),
    { wrapper },
  );

  return { ...view, invalidate };
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useGoogleLinkResult", () => {
  it("does nothing without ?google", () => {
    const { result, invalidate } = setup("/settings?tab=1");

    expect(toast).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
    expect(result.current.link.highlight).toBe(false);
    expect(result.current.location.search).toBe("?tab=1");
  });

  it("connected: success toast, refreshes the status, cleans the address", () => {
    const { result, invalidate } = setup("/settings?google=connected&tab=1");

    expect(toast.success).toHaveBeenCalledWith("settings.googleLinkSuccess", {
      id: "google-link-result",
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["GOOGLE_STATUS"] });
    expect(result.current.location.search).toBe("?tab=1");
    expect(result.current.link.highlight).toBe(true);

    act(() => result.current.link.clearHighlight());
    expect(result.current.link.highlight).toBe(false);
  });

  it("cancelled: a neutral toast, not an error", () => {
    const { result } = setup("/settings?google=error&reason=cancelled");

    expect(toast).toHaveBeenCalledWith("settings.googleLinkCancelled", {
      id: "google-link-result",
    });
    expect(toast.error).not.toHaveBeenCalled();
    expect(result.current.location.search).toBe("");
  });

  it.each([
    ["expired", "settings.googleLinkExpired"],
    ["failed", "settings.googleLinkFailed"],
    ["something-new", "settings.googleLinkFailed"],
  ])("reason=%s: error toast %s", (reason, key) => {
    setup(`/settings?google=error&reason=${reason}`);

    expect(toast.error).toHaveBeenCalledWith(key, { id: "google-link-result" });
  });

  it("error without a reason counts as failed", () => {
    setup("/settings?google=error");

    expect(toast.error).toHaveBeenCalledWith("settings.googleLinkFailed", {
      id: "google-link-result",
    });
  });

  it("shows the toast once: the cleaned address doesn't fire it again", () => {
    const { rerender } = setup("/settings?google=connected");

    rerender();
    expect(toast.success).toHaveBeenCalledTimes(1);
  });
});
