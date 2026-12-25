import { Select as HeroSelect, type SelectProps } from "@heroui/select";
import { type ForwardedRef, forwardRef } from "react";

import { TOP_LAYER } from "@/shared/lib/topLayer";

export { SelectItem } from "@heroui/select";

function SelectInLayer(
  { popoverProps, ...props }: SelectProps,
  ref: ForwardedRef<HTMLSelectElement>,
) {
  return (
    <HeroSelect
      ref={ref}
      popoverProps={{ ...TOP_LAYER, ...popoverProps }}
      {...props}
    />
  );
}

/** HeroUI Select that also works inside dialogs. Use it instead of HeroUI's. */
export const Select = forwardRef(SelectInLayer) as typeof HeroSelect;
