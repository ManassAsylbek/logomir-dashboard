import type { CSSProperties, ReactNode } from "react";

import { cn } from "@heroui/theme";

import { Dolphin } from "@/shared/ui/brand";

/*
 * A storybook ship resting on the sand at the bottom of the page. The footer
 * is written on its white hull, the signal flags and portholes carry sounds.
 *
 * The rigging and the deck are one drawing that scales with the width. The
 * hull below them is an HTML box cut to a rounded shape, so it grows with the
 * text. Both sides of the joint are vertical there, which hides the seam.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** The deck line: high at the stern and the bow, low in the middle. */
const SHEER = "M60 385C250 465 450 485 620 485C820 485 1000 455 1170 365";

const RAIL_POSTS = [
  [384, 470],
  [432, 476],
  [480, 480],
  [528, 483],
  [576, 485],
  [624, 485],
  [672, 484],
  [720, 482],
  [768, 479],
  [816, 474],
  [864, 467],
  [912, 458],
  [960, 446],
  [1008, 433],
  [1056, 416],
] as const;

/** Signal flags on the ropes between the masts: one sound on each. */
const FLAGS = [
  { x: 291, y: 145, letter: "А", fill: "#ff7f8e" },
  { x: 347, y: 149, letter: "О", fill: "#ffc94d" },
  { x: 401, y: 137, letter: "У", fill: "#5cc48d" },
  { x: 451, y: 109, letter: "М", fill: "#58b4ff" },
  { x: 749, y: 100, letter: "Р", fill: "#ffc94d" },
  { x: 803, y: 116, letter: "Л", fill: "#ff7f8e" },
  { x: 859, y: 115, letter: "Ш", fill: "#5cc48d" },
] as const;

const PENNANT_MOTION = {
  "--t": "3.2s",
  transformBox: "fill-box",
  transformOrigin: "0% 50%",
} as Vars;

function Rigging() {
  return (
    <svg
      aria-hidden="true"
      className="relative block w-full overflow-visible"
      viewBox="0 0 1200 540"
    >
      <defs>
        <linearGradient id="ship-wood" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffdca0" />
          <stop offset="1" stopColor="#dd9a4c" />
        </linearGradient>
        <linearGradient id="ship-gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe48f" />
          <stop offset="1" stopColor="#f7b32f" />
        </linearGradient>
        <linearGradient id="ship-cloth" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcebff" />
        </linearGradient>
        <linearGradient id="ship-yellow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe38a" />
          <stop offset="1" stopColor="#ffbe3d" />
        </linearGradient>
        <linearGradient id="ship-coral" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff9d9d" />
          <stop offset="1" stopColor="#f3677f" />
        </linearGradient>
        <linearGradient id="ship-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9fdcff" />
          <stop offset="1" stopColor="#4ea9f5" />
        </linearGradient>
        <linearGradient id="ship-side" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f8fbff" />
        </linearGradient>
        <clipPath id="ship-topsail">
          <path d="M492 80C552 72 648 72 708 80C734 118 738 160 726 196C662 178 538 178 474 196C462 160 466 118 492 80Z" />
        </clipPath>
        <clipPath id="ship-foresail">
          <path d="M804 254C860 246 940 246 996 254C1024 300 1026 346 1010 390C954 370 846 370 790 390C774 346 776 300 804 254Z" />
        </clipPath>
      </defs>

      {/* Ropes */}
      <g fill="none" opacity=".75" stroke="#ffe7bd" strokeWidth="3">
        <path d="M240 126L72 384M900 104L1190 326M600 48L352 455M900 98L1100 392" />
      </g>

      {/* Masts and the bowsprit */}
      <g fill="url(#ship-wood)">
        <rect height="190" rx="7" width="14" x="233" y="118" />
        <rect height="400" rx="7" width="14" x="893" y="86" />
        <rect height="450" rx="8" width="16" x="592" y="42" />
        <rect
          height="14"
          rx="7"
          transform="rotate(-24 1100 398)"
          width="112"
          x="1096"
          y="386"
        />
      </g>

      {/* Pennants on the mast tops */}
      <path
        className="ocean-sway"
        d="M606 40C636 26 656 52 690 38C676 52 676 62 688 74C656 84 636 60 606 72Z"
        fill="url(#ship-coral)"
        style={PENNANT_MOTION}
      />
      <path
        className="ocean-sway"
        d="M906 84C930 72 948 94 976 82C964 94 964 102 974 112C948 120 930 100 906 110Z"
        fill="url(#ship-sky)"
        style={{ ...PENNANT_MOTION, "--delay": "-1.4s" } as Vars}
      />

      {/* Mizzen sail and jib */}
      <path
        d="M252 148C320 164 362 208 374 272C332 284 292 284 252 276Z"
        fill="url(#ship-yellow)"
      />
      <path
        d="M1022 208C1084 244 1140 290 1180 336C1130 352 1080 356 1034 352C1046 306 1042 254 1022 208Z"
        fill="url(#ship-sky)"
      />
      <path
        d="M1040 236C1056 270 1058 306 1052 336"
        fill="none"
        opacity=".55"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="7"
      />

      {/* Fore mast sails */}
      <path
        d="M824 132C870 126 930 126 976 132C998 166 1000 200 990 232C946 218 854 218 810 232C800 200 802 166 824 132Z"
        fill="url(#ship-yellow)"
      />
      <g clipPath="url(#ship-foresail)">
        <path d="M770 240h260v160H770z" fill="url(#ship-cloth)" />
        <path
          d="M812 240C800 300 800 350 806 400h30C830 350 832 300 840 240ZM880 240C876 300 876 350 878 400h44C924 350 924 300 920 240ZM960 240C968 300 970 350 964 400h30C1000 350 1000 300 988 240Z"
          fill="url(#ship-coral)"
        />
      </g>

      {/* Main mast sails, the big one with the logo */}
      <g clipPath="url(#ship-topsail)">
        <path d="M450 60h300v150H450z" fill="url(#ship-cloth)" />
        <path
          d="M506 60C490 110 488 160 494 210h30C520 160 522 110 534 60ZM578 60C574 110 574 160 576 210h48C626 160 626 110 622 60ZM666 60C678 110 680 160 676 210h30C712 160 710 110 694 60Z"
          fill="url(#ship-sky)"
        />
      </g>
      <path
        d="M450 218C520 208 680 208 750 218C792 280 796 348 772 404C694 376 506 376 428 404C404 348 408 280 450 218Z"
        fill="url(#ship-cloth)"
      />
      <path
        d="M456 240C432 288 430 334 440 374"
        fill="none"
        opacity=".9"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="9"
      />
      <image
        height="156"
        href="/logo-dolphin.png"
        width="156"
        x="522"
        y="218"
      />

      {/* Yards */}
      <g fill="url(#ship-wood)">
        <rect height="12" rx="6" width="244" x="478" y="72" />
        <rect height="13" rx="6.5" width="332" x="434" y="208" />
        <rect height="11" rx="5.5" width="176" x="812" y="124" />
        <rect height="12" rx="6" width="216" x="792" y="246" />
      </g>

      {/* Signal flags with sounds */}
      <g fill="none" stroke="#ffe7bd" strokeWidth="3">
        <path d="M240 126Q370 190 486 80M714 80Q800 140 898 104" />
      </g>
      {FLAGS.map((flag) => (
        <g key={flag.letter} transform={`translate(${flag.x} ${flag.y})`}>
          <path
            d="M-21-2h42q3 0 2 3L3 50q-3 5-6 0L-23 1q-1-3 2-3Z"
            fill={flag.fill}
          />
          <text
            fill="#fff"
            fontSize="24"
            fontWeight="900"
            textAnchor="middle"
            y="22"
          >
            {flag.letter}
          </text>
        </g>
      ))}

      {/* Stern cabin */}
      <rect
        fill="url(#ship-cloth)"
        height="170"
        rx="16"
        width="200"
        x="140"
        y="312"
      />
      <rect
        fill="url(#ship-coral)"
        height="34"
        rx="17"
        width="244"
        x="118"
        y="290"
      />
      <path
        d="M138 300h150"
        opacity=".5"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="6"
      />
      {[196, 284].map((x) => (
        <g key={x}>
          <circle cx={x} cy="372" fill="url(#ship-gold)" r="29" />
          <circle cx={x} cy="372" fill="#5fb6f7" r="21" />
          <path
            d={`M${x - 11} 366q3-9 11-10`}
            fill="none"
            opacity=".8"
            stroke="#fff"
            strokeLinecap="round"
            strokeWidth="5"
          />
        </g>
      ))}

      {/* Railing */}
      <g stroke="#fff" strokeLinecap="round" strokeWidth="8">
        {RAIL_POSTS.map(([x, y]) => (
          <path key={x} d={`M${x} ${y}V${y - 34}`} />
        ))}
      </g>
      <path
        d="M366 432C450 446 540 450 620 450C800 450 940 424 1074 376"
        fill="none"
        stroke="url(#ship-gold)"
        strokeLinecap="round"
        strokeWidth="10"
      />

      {/* Upper part of the hull */}
      <path
        d={`${SHEER}C1150 440 1112 480 1112 541L88 541C88 490 74 440 60 385Z`}
        fill="url(#ship-side)"
      />
      <path
        d="M70 413C256 493 452 513 620 513C818 513 990 484 1156 402"
        fill="none"
        stroke="#ff8492"
        strokeWidth="7"
      />
      <path
        d={SHEER}
        fill="none"
        stroke="#f7b32f"
        strokeLinecap="round"
        strokeWidth="20"
      />
      <path
        d={SHEER}
        fill="none"
        stroke="#ffe48f"
        strokeLinecap="round"
        strokeWidth="8"
        transform="translate(0 -4)"
      />
    </svg>
  );
}

/** A gold porthole with a sound inside; the middle one is the dolphin's. */
function Porthole({
  letter,
  className,
}: {
  letter?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block h-12 w-12 shrink-0 rounded-full bg-[linear-gradient(#ffe48f,#f7b32f)] p-[5px] shadow-[0_6px_14px_-4px_rgba(4,24,74,0.5)] md:h-[4.5rem] md:w-[4.5rem] md:p-[7px]",
        className,
      )}
    >
      <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_28%,#ffffff,#c9ecff_45%,#7fc8fb)] text-lg font-black text-[#0b3d7a] md:text-3xl">
        {letter ?? (
          <Dolphin className="absolute -bottom-[12%] left-1/2 w-[96%] -translate-x-1/2" />
        )}
        <span className="absolute left-[16%] top-[13%] h-[22%] w-[13%] rotate-[35deg] rounded-full bg-white/90" />
      </span>
    </span>
  );
}

export function FooterShip({ children }: { children: ReactNode }) {
  return (
    // On a phone the ship is a little wider than the screen: the hull fills
    // the width and only the tips of the bow and the stern are cut off.
    <div className="relative -ml-[8%] w-[116%] sm:mx-auto sm:w-full sm:max-w-[1040px] sm:px-5">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-[4%] h-[70%] bg-[radial-gradient(closest-side,rgb(94_190_255_/_0.32),transparent)]"
      />
      <Rigging />
      <div className="relative -mt-px">
        <svg aria-hidden="true" className="absolute h-0 w-0">
          <clipPath clipPathUnits="objectBoundingBox" id="ship-hull">
            <path d="M.0733 0H.9267C.9267 .6 .8667 1 .7167 1H.2833C.1333 1 .0733 .6 .0733 0Z" />
          </clipPath>
          {/* A phone's hull is tall: it stays straight beside the text */}
          <clipPath clipPathUnits="objectBoundingBox" id="ship-hull-tall">
            <path d="M.0733 0H.9267V.7C.9267 .9 .8667 1 .7167 1H.2833C.1333 1 .0733 .9 .0733 .7Z" />
          </clipPath>
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(#f8fbff,#e6f1ff)] [clip-path:url(#ship-hull-tall)] md:[clip-path:url(#ship-hull)]"
        >
          {/* Painted bottom with a coral stripe, bent like the deck */}
          <svg
            className="absolute inset-x-0 bottom-0 h-44 w-full md:h-52"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <defs>
              <linearGradient id="ship-bottom" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#4aa9fb" />
                <stop offset="1" stopColor="#1c62d6" />
              </linearGradient>
            </defs>
            <path d="M0 0Q50 16 100 0V100H0Z" fill="#ff8492" />
            <path d="M0 6Q50 22 100 6V100H0Z" fill="url(#ship-bottom)" />
          </svg>
        </div>
        <div className="relative px-[13%] pt-5 text-ink md:pt-6">
          {children}
          <div
            aria-hidden="true"
            className="mt-[4.5rem] flex items-center justify-center gap-5 pb-[4.5rem] md:mt-20 md:gap-9 md:pb-[4.75rem]"
          >
            <Porthole className="hidden lg:block" letter="А" />
            <Porthole letter="О" />
            <Porthole />
            <Porthole letter="У" />
            <Porthole className="hidden lg:block" letter="И" />
          </div>
        </div>
      </div>
    </div>
  );
}
