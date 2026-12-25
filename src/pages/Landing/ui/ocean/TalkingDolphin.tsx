import { useEffect, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { Volume2, VolumeX } from "lucide-react";
import { useTranslation } from "react-i18next";

import { hush, speak } from "./voice";

import { Dolphin } from "@/shared/ui/brand";

/** The big dolphin that reads its text aloud; a second tap stops it. */
export function TalkingDolphin({
  clip,
  label,
  className,
}: {
  clip: string;
  label: string;
  className?: string;
}) {
  const { i18n } = useTranslation();
  const [talking, setTalking] = useState(false);
  const busy = useRef(false);

  // It does not go on talking when the page is left or the language changes.
  useEffect(
    () => () => {
      if (busy.current) hush();
    },
    [i18n.language],
  );

  const toggle = () => {
    if (busy.current) {
      hush();

      return;
    }
    busy.current = true;
    setTalking(true);
    speak(`${i18n.language}/${clip}`, () => {
      busy.current = false;
      setTalking(false);
    });
  };

  const Icon = talking ? VolumeX : Volume2;

  return (
    <button
      aria-label={label}
      aria-pressed={talking}
      className={cn(
        "group relative block cursor-pointer rounded-[3rem] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-4 focus-visible:ring-white/80",
        className,
      )}
      type="button"
      onClick={toggle}
    >
      <span className="block motion-safe:animate-bob">
        <Dolphin
          aria-hidden="true"
          className="w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute bottom-[4%] right-[2%] flex h-12 w-12 items-center justify-center rounded-full text-[#6b4200] md:h-14 md:w-14",
          talking ? "border-[3px] border-white bg-white" : "ocean-tap-hint",
        )}
      >
        <Icon className="h-6 w-6" strokeWidth={2.5} />
      </span>
    </button>
  );
}
