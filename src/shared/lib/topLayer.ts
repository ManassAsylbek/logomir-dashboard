/**
 * For everything that opens over a dialog. The dialog keeps the focus inside
 * itself and doesn't know lists and popovers as its own (they come with another
 * copy of react-aria), so it took the focus back and they closed at once.
 * React-aria leaves the elements with this attribute alone.
 */
export const TOP_LAYER = { "data-react-aria-top-layer": "true" } as const;

export const TOP_LAYER_SELECTOR = "[data-react-aria-top-layer]";
