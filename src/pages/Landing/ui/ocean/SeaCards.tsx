import type { CSSProperties, ReactNode } from "react";

import { useId } from "react";
import { cn } from "@heroui/theme";

/*
 * Cards of the landing drawn as things from the sea: a scallop shell with a
 * pearl, a submarine with a porthole and a scroll with a golden key. All of
 * them stretch with their text.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** A round ship window with bolts around a white glass. */
export function Porthole({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block aspect-square rounded-full bg-[linear-gradient(150deg,#fff3c4,#ffc94d_45%,#e09a1f)] shadow-[0_18px_30px_-14px_rgba(2,24,70,0.8)]",
        className,
      )}
    >
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[7%] w-[7%] rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff7d6,#c98612)]"
          style={{
            transform: `translate(-50%, -50%) rotate(${i * 45}deg) translateY(-650%)`,
          }}
        />
      ))}
      <span className="absolute inset-[9%] flex items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e6f4ff)] ring-4 ring-[#b87a10]/30">
        <img
          alt=""
          aria-hidden="true"
          className="ocean-jelly h-[72%] w-[72%] object-contain transition-transform duration-500 group-hover:scale-110"
          decoding="async"
          loading="lazy"
          src={src}
        />
        {/* Glare on the glass */}
        <span
          aria-hidden="true"
          className="absolute -left-[10%] top-[8%] h-[30%] w-[70%] -rotate-[30deg] rounded-full bg-white/50 blur-[2px]"
        />
      </span>
    </span>
  );
}

/* ─── Scallop shell ────────────────────────────────────────────────────── */

const SHELL_TONES = {
  pink: ["#ffe3ec", "#ff9dbd"],
  yellow: ["#fff3c6", "#ffcf57"],
  sky: ["#def2ff", "#7fc9ff"],
  mint: ["#d6f8e7", "#76d9b0"],
} as const;

export type ShellTone = keyof typeof SHELL_TONES;

/** The fan of a scallop with two ears at the hinge; ribs meet the notches. */
const SHELL =
  "M12 196A50 50 0 0 1 22 102A47 47 0 0 1 77 34A42 42 0 0 1 150 11A42 42 0 0 1 223 34A47 47 0 0 1 278 102A50 50 0 0 1 288 196C278 246 234 292 184 316L216 321Q224 323 221 331L218 339Q217 343 211 343H89Q83 343 82 339L79 331Q76 323 84 321L116 316C66 292 22 246 12 196Z";
const RIBS =
  "M144 316Q56 232 22 102M147 316Q100 190 77 34M150 316V11M153 316Q200 190 223 34M156 316Q244 232 278 102";

export function ShellCard({
  tone,
  icon,
  tilt = 0,
  index = 0,
  children,
}: {
  tone: ShellTone;
  icon: string;
  tilt?: number;
  index?: number;
  children: ReactNode;
}) {
  const id = useId();
  const [light, dark] = SHELL_TONES[tone];

  return (
    <div
      className="group relative mx-auto flex h-full min-h-[21rem] w-full max-w-[20rem] flex-col items-center px-10 pb-24 pt-20 text-center transition-transform duration-500 ease-out [transform:rotate(var(--tilt))] hover:[transform:rotate(0deg)_translateY(-10px)] motion-reduce:transition-none lg:px-8"
      style={{ "--tilt": `${tilt}deg` } as Vars}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full overflow-visible drop-shadow-[0_22px_26px_rgba(2,24,70,0.45)]"
        preserveAspectRatio="none"
        viewBox="0 0 300 345"
      >
        <defs>
          <radialGradient cx=".5" cy=".3" id={`${id}shell`} r=".85">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".45" stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        </defs>
        <path
          d={SHELL}
          fill={`url(#${id}shell)`}
          stroke="#fff"
          strokeLinejoin="round"
          strokeWidth="5"
        />
        <path
          d={RIBS}
          fill="none"
          opacity=".5"
          stroke={dark}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          d="M98 332H202"
          fill="none"
          opacity=".8"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="4"
        />
      </svg>
      {/* The pearl with the picture */}
      <span
        className="ocean-float absolute left-1/2 top-0 -ml-12 -mt-9 flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_34%_28%,#ffffff_30%,#efeaff_62%,#cfd9ff)] shadow-[0_12px_22px_-8px_rgba(2,24,70,0.55),inset_0_-6px_12px_rgba(120,130,220,0.25)]"
        style={{ "--t": `${6 + index}s`, "--delay": `${-index}s` } as Vars}
      >
        <span className="absolute left-3.5 top-3 h-6 w-3.5 rotate-[35deg] rounded-full bg-white" />
        <img
          alt=""
          aria-hidden="true"
          className="ocean-jelly relative h-14 w-14 object-contain transition-transform duration-500 motion-safe:group-hover:scale-110"
          decoding="async"
          loading="lazy"
          src={icon}
        />
      </span>
      {children}
    </div>
  );
}

/* ─── Submarine ────────────────────────────────────────────────────────── */

const SUB_TONES = {
  cyan: "from-[#c9f5f7] to-[#6fd6e2]",
  blue: "from-[#d6ebff] to-[#86c0ff]",
  peri: "from-[#e4e2ff] to-[#aeaaff]",
  yellow: "from-[#fff0b5] to-[#ffcb4f]",
} as const;

export type SubTone = keyof typeof SUB_TONES;

/** A submarine that swims to the left: porthole in front, propeller behind. */
export function SubmarineCard({
  tone,
  icon,
  index = 0,
  children,
}: {
  tone: SubTone;
  icon: string;
  index?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="group relative h-full transition-transform duration-700 ease-out motion-safe:hover:-translate-x-2.5"
      style={{ "--sub": index } as Vars}
    >
      <div
        className="ocean-float relative flex h-full flex-col pl-2 pr-9 pt-16 sm:pr-12"
        style={
          {
            "--t": `${7 + (index % 3)}s`,
            "--delay": `${-index * 1.7}s`,
          } as Vars
        }
      >
        {/* Tower with the periscope */}
        <svg
          aria-hidden="true"
          className="absolute left-1/2 top-0 -ml-[5.9rem] h-[4.6rem] w-40 sm:left-[44%] sm:ml-0"
          viewBox="0 0 160 74"
        >
          <path
            d="M58 34V14Q58 6 50 6H34"
            fill="none"
            stroke="#f7b32f"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <circle
            cx="31"
            cy="7"
            fill="#c9ecff"
            r="6"
            stroke="#f7b32f"
            strokeWidth="3"
          />
          <path
            d="M10 74 24 38Q28 28 38 28H112Q122 28 126 38L142 74Z"
            fill="#ffffff"
          />
          <path
            d="M36 38H92"
            stroke="#d6e8fb"
            strokeLinecap="round"
            strokeWidth="6"
          />
        </svg>

        {/* Fins and the propeller */}
        <svg
          aria-hidden="true"
          className="absolute bottom-0 right-0 top-16 my-auto h-28 w-16 sm:w-20"
          viewBox="0 0 80 112"
        >
          <path
            d="M0 40 40 12Q50 8 48 20L44 56 48 92Q50 104 40 100L0 72Z"
            fill="#f7b32f"
          />
          <path
            d="M44 56h20"
            stroke="#d98f1a"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <g className="ocean-propeller">
            <ellipse cx="68" cy="34" fill="#ffe08a" rx="7" ry="20" />
            <ellipse cx="68" cy="78" fill="#ffd25e" rx="7" ry="20" />
          </g>
          <circle cx="68" cy="56" fill="#d98f1a" r="7" />
        </svg>
        {/* Bubbles behind it */}
        {[0, 1, 2].map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className="ocean-blow absolute right-1 top-[60%] rounded-full bg-white/70 opacity-0"
            style={
              {
                width: 7 + n * 3,
                height: 7 + n * 3,
                "--dx": `${16 + n * 10}px`,
                "--dy": `${-60 - n * 26}px`,
                "--t": "2.4s",
                "--delay": `${-n * 0.8}s`,
              } as Vars
            }
          />
        ))}

        {/* The hull */}
        <div
          className={cn(
            "relative flex flex-1 flex-col items-center gap-4 rounded-[5.5rem] bg-gradient-to-b px-8 pb-11 pt-6 text-center shadow-[0_26px_44px_-22px_rgba(2,24,70,0.85),inset_0_-14px_0_rgba(3,40,100,0.10),inset_0_4px_0_rgba(255,255,255,0.65)] sm:flex-row sm:gap-6 sm:rounded-[7rem] sm:py-6 sm:pl-6 sm:pr-10 sm:text-left",
            SUB_TONES[tone],
          )}
        >
          {/* Headlight */}
          <span
            aria-hidden="true"
            className="absolute -left-2 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-4 border-[#f7b32f] bg-[#fff8d6] shadow-[-8px_0_26px_10px_rgba(255,243,184,0.65)]"
          />
          <Porthole className="w-28 shrink-0 md:w-32" src={icon} />
          <div className="relative">{children}</div>
          {/* Rivets */}
          <span
            aria-hidden="true"
            className="absolute inset-x-[18%] bottom-[5px] h-1.5 bg-[radial-gradient(circle,rgb(255_255_255_/_0.75)_2.5px,transparent_3px)] bg-[length:26px_6px]"
          />
        </div>
      </div>
    </div>
  );
}

/* ─── Scroll with a golden key ─────────────────────────────────────────── */

const SPARK = "M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z";

/** A golden key with a heart for its bow and a ribbon tied under it. */
function HeartKey({ className }: { className?: string }) {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={cn("overflow-visible", className)}
      viewBox="0 0 120 170"
    >
      <defs>
        <linearGradient id={`${id}gold`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset=".45" stopColor="#ffc93f" />
          <stop offset="1" stopColor="#ee9a1c" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id}gold)`}>
        <path d="M62 122H86Q91 122 91 127V131Q91 136 86 136H62ZM62 142H80Q85 142 85 147V151Q85 156 80 156H62Z" />
        <rect height="88" rx="8" width="16" x="52" y="78" />
        <path
          clipRule="evenodd"
          d="M60 86C30 66 8 50 8 29C8 13 20 4 33 4C45 4 54 10 60 20C66 10 75 4 87 4C100 4 112 13 112 29C112 50 90 66 60 86ZM60 63C75 52 92 43 92 30C92 24 88 21 83 21C74 21 66 28 60 40C54 28 46 21 37 21C32 21 28 24 28 30C28 43 45 52 60 63Z"
          fillRule="evenodd"
        />
      </g>
      <path
        d="M17 32C16 20 24 12 34 12M57 104V150"
        fill="none"
        opacity=".85"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="4"
      />
      {/* Ribbon */}
      <path
        d="M58 96 40 124 47 123 51 130 64 98ZM62 96 78 118 72 119 70 126 56 98Z"
        fill="#e2475b"
      />
      <path
        d="M60 94C46 80 30 80 30 92C30 105 46 106 60 94ZM60 94C74 80 90 80 90 92C90 105 74 106 60 94Z"
        fill="#ff6b7d"
      />
      <rect fill="#e2475b" height="14" rx="6" width="15" x="52.5" y="87" />
    </svg>
  );
}

/** One rolled end of the parchment. */
function Roll({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute -inset-y-3 w-6 rounded-full bg-[linear-gradient(90deg,#d99f4e,#ffe9b9_38%,#f6cf86_66%,#c98a3a)] shadow-[0_18px_26px_-10px_rgba(2,24,70,0.7)] sm:w-8",
        className,
      )}
    >
      {["top-1", "bottom-1"].map((side) => (
        <span
          key={side}
          className={cn(
            "absolute inset-x-1 h-3 rounded-full bg-[#b9782c] shadow-[inset_0_0_0_3px_#eebf73] sm:h-4",
            side,
          )}
        />
      ))}
    </span>
  );
}

/** An unrolled parchment; the part of the text between "|" is underlined. */
export function KeyScroll({ text }: { text: string }) {
  return (
    <div className="group relative px-3 sm:px-4">
      <div className="relative flex flex-col items-center gap-3 bg-[linear-gradient(90deg,#f3d08c,#fff6dd_9%,#fffaec_50%,#fff3d3_91%,#eec67c)] px-7 pb-8 pt-6 text-center shadow-[0_28px_44px_-22px_rgba(2,24,70,0.85)] sm:flex-row sm:justify-center sm:gap-8 sm:px-12 sm:py-8 sm:text-left md:gap-12">
        {/* A stitched line along both edges */}
        {["top-2.5", "bottom-2.5"].map((side) => (
          <span
            key={side}
            aria-hidden="true"
            className={cn(
              "absolute inset-x-6 border-t-2 border-dashed border-[#e2b364]/70 sm:inset-x-9",
              side,
            )}
          />
        ))}
        <span className="relative shrink-0">
          <span
            aria-hidden="true"
            className="absolute -inset-3 rounded-full bg-[#ffd866]/45 blur-xl"
          />
          <span
            className="ocean-sway relative block"
            style={{ "--t": "5s", transformOrigin: "50% 0%" } as Vars}
          >
            <HeartKey className="ocean-jelly h-28 rotate-[16deg] drop-shadow-[0_8px_8px_rgba(150,90,10,0.35)] sm:h-36" />
          </span>
          <svg
            aria-hidden="true"
            className="absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] overflow-visible"
            fill="#ffb21f"
            viewBox="0 0 120 160"
          >
            {[
              { x: 6, y: 34, s: 0.9, d: 0 },
              { x: 116, y: 66, s: 1.1, d: -1.4 },
              { x: 18, y: 128, s: 0.7, d: -2.6 },
            ].map((p) => (
              <g key={p.x} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
                <path
                  className="ocean-glow"
                  d={SPARK}
                  style={{ "--delay": `${p.d}s` } as Vars}
                />
              </g>
            ))}
          </svg>
        </span>
        <p className="ocean-title relative text-balance text-xl leading-snug text-[#123a7a] sm:max-w-[20rem] sm:text-2xl md:max-w-[25rem] md:text-[28px]">
          {text.split("|").map((part, i) =>
            i % 2 ? (
              <span
                key={i}
                className="whitespace-nowrap bg-[linear-gradient(#ffcf4a,#ffcf4a)] bg-[length:100%_0.32em] bg-[position:0_88%] bg-no-repeat"
              >
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </p>
      </div>
      <Roll className="left-0" />
      <Roll className="right-0" />
    </div>
  );
}
