import type { DolphinAccessory } from "./Dolphin";

import { cn } from "@heroui/theme";

import { Dolphin } from "./Dolphin";
import { Balloon, Cloud, Fish, Sun, Wave } from "./Scenery";

interface SeaSceneProps {
  accessory?: DolphinAccessory;
  /** Size and place of the dolphin; the water covers its lower part. */
  dolphinClassName?: string;
  /** Places of the sun and the clouds: they must not sit under the text. */
  sunClassName?: string;
  cloudClassName?: string;
  smallCloudClassName?: string;
  className?: string;
}

const Bubble = ({ className }: { className: string }) => (
  <span
    className={cn(
      "absolute rounded-full bg-white/25 after:absolute after:left-[18%] after:top-[18%] after:h-1/4 after:w-1/4 after:rounded-full after:bg-white/80",
      className,
    )}
  />
);

/** The app's start screen as a background: sky, dolphin with a balloon, sea. */
export function SeaScene({
  accessory = "none",
  dolphinClassName,
  sunClassName,
  cloudClassName,
  smallCloudClassName,
  className,
}: SeaSceneProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#5cc6fe] via-[#97dffe] via-55% to-[#cdf2ff]",
        className,
      )}
    >
      <Sun className={cn("absolute h-14 w-14 md:h-20 md:w-20", sunClassName)} />
      <Cloud
        className={cn(
          "absolute w-36 text-white/90 motion-safe:animate-drift md:w-52",
          cloudClassName,
        )}
      />
      <Cloud
        className={cn(
          "absolute w-28 text-white/70 motion-safe:animate-drift md:w-40",
          smallCloudClassName,
        )}
      />

      <Wave className="h-[33%]" color="#80dcfb" crest={30} period={620} />
      <Wave className="h-[29%]" color="#45c6f6" crest={36} period={480} />

      <div className={cn("absolute", dolphinClassName)}>
        <div className="relative motion-safe:animate-bob">
          <Dolphin accessory={accessory} className="w-full" />
          <Balloon className="absolute left-[80%] top-[-27%] w-[36%] origin-bottom motion-safe:animate-sway" />
        </div>
      </div>

      <Wave className="h-[23%]" color="#1fb0ee" crest={40} period={560} />
      <Wave className="h-[15%]" color="#1391e6" crest={30} period={700} />
      <Wave className="h-[8%]" color="#0b77d7" crest={24} period={460} />

      <Bubble className="bottom-[15%] left-[12%] h-5 w-5" />
      <Bubble className="bottom-[9%] left-[46%] h-4 w-4" />
      <Bubble className="bottom-[17%] right-[10%] h-6 w-6" />
      <Bubble className="bottom-[5%] right-[34%] h-3 w-3" />
      <Fish className="absolute bottom-[9%] left-[20%] w-14 motion-safe:animate-drift md:w-20" />
      <Fish
        className="absolute bottom-[4%] right-[16%] w-12 -scale-x-100 md:w-16"
        color="#ff5c9a"
        fin="#e22f77"
      />
    </div>
  );
}
