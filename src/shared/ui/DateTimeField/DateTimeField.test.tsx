import { HeroUIProvider } from "@heroui/system";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DateField, TimeField } from ".";

// jsdom has no layout, the calendar only wants the class to exist.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const show = (ui: JSX.Element) =>
  render(<HeroUIProvider locale="ru-RU">{ui}</HeroUIProvider>);

// react-aria listens to pointer events; `detail: 0` is a click without them.
const click = (el: Element) => fireEvent.click(el, { detail: 0 });
const day = (n: string) =>
  screen
    .getAllByRole("button")
    .find((b) => b.textContent === n && b.closest("td"))!;

describe("DateField", () => {
  it("shows the date in words and gives the chosen day", () => {
    const onChange = vi.fn();

    show(<DateField label="Дата" value="2026-12-28" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /Дата/ });

    expect(trigger.textContent).toContain("28 декабря 2026");
    click(trigger);
    click(day("15"));
    expect(onChange).toHaveBeenCalledWith("2026-12-15");
  });

  it("doesn't give days before `min` and unavailable ones", () => {
    const onChange = vi.fn();
    const onMonthChange = vi.fn();

    show(
      <DateField
        aria-label="День"
        isUnavailable={(d) => d === "2026-12-29"}
        min="2026-12-20"
        value="2026-12-28"
        onChange={onChange}
        onMonthChange={onMonthChange}
      />,
    );
    click(screen.getByRole("button", { name: /День/ }));
    expect(onMonthChange).toHaveBeenCalledWith("2026-12");
    click(day("29"));
    click(day("19"));
    expect(onChange).not.toHaveBeenCalled();
    click(day("21"));
    expect(onChange).toHaveBeenCalledWith("2026-12-21");
  });
});

describe("TimeField", () => {
  it("changes hours and minutes separately", () => {
    const onChange = vi.fn();

    show(<TimeField label="Начало" value="10:07" onChange={onChange} />);
    click(screen.getByRole("button", { name: /Начало/ }));
    // A minute that is off the 5-minute grid stays in the list.
    expect(
      screen.getByRole("option", { name: "07", selected: true }),
    ).toBeTruthy();
    click(screen.getByRole("option", { name: "14" }));
    expect(onChange).toHaveBeenLastCalledWith("14:07");
    click(screen.getByRole("option", { name: "30" }));
    expect(onChange).toHaveBeenLastCalledWith("10:30");
  });

  it("closes on Escape without telling the dialog around", () => {
    const onKeyDown = vi.fn();

    show(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={onKeyDown}>
        <TimeField label="Начало" value="10:00" onChange={vi.fn()} />
      </div>,
    );
    const trigger = screen.getByRole("button", { name: /Начало/ });

    click(trigger);
    expect(document.activeElement).toBe(
      screen.getByRole("option", { name: "10", selected: true }),
    );
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    // The picker is closed: now Escape belongs to the dialog.
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
