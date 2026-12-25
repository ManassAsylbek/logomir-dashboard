import { HeroUIProvider } from "@heroui/system";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Select, SelectItem } from ".";

import { AppModal } from "@/shared/ui/kit";

// jsdom has no layout, the list only wants the class to exist.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe("Select", () => {
  it("keeps the focus and stays open inside a dialog", async () => {
    render(
      <HeroUIProvider disableAnimation>
        <AppModal isOpen title="Диалог" onClose={vi.fn()}>
          <Select aria-label="Специалист">
            <SelectItem key="1">Айнура</SelectItem>
          </Select>
        </AppModal>
      </HeroUIProvider>,
    );
    // Opened from the dialog itself, as with a mouse: the field isn't focused.
    fireEvent.click(
      document.querySelector('button[aria-haspopup="listbox"]')!,
      { detail: 0 },
    );
    await act(() => new Promise((r) => setTimeout(r, 50)));

    const list = screen.getByRole("listbox");

    expect(
      list
        .closest("[data-react-aria-top-layer]")
        ?.contains(document.activeElement),
    ).toBe(true);
  });

  it("a press beside the dialog closes only what is open over it", () => {
    const onClose = vi.fn();
    const layer = document.createElement("div");
    const pressBeside = () => {
      fireEvent.pointerDown(document.body, { button: 0 });
      fireEvent.pointerUp(document.body, { button: 0 });
      fireEvent.click(document.body);
    };

    layer.setAttribute("data-react-aria-top-layer", "true");
    render(
      <HeroUIProvider disableAnimation>
        <AppModal isOpen title="Диалог" onClose={onClose}>
          Текст
        </AppModal>
      </HeroUIProvider>,
    );
    document.body.append(layer);
    pressBeside();
    expect(onClose).not.toHaveBeenCalled();
    layer.remove();
    pressBeside();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
