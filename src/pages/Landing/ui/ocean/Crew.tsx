import type { ReactNode } from "react";

import { cn } from "@heroui/theme";

/*
 * The crew of the hero ship: a speech therapist and three children, drawn as
 * vectors. Every figure stands with the centre of its head at 0,0 and is cut
 * off by the ship's side below the chest.
 */

export interface FigureProps {
  /** Says something right now: the mouth moves and the hand waves. */
  talking?: boolean;
  /** Letter on the therapist's card. */
  letter?: string;
}

const INK = "#2b2340";

/** Gradients shared by all figures; rendered once per drawing. */
export function CrewDefs() {
  return (
    <>
      <linearGradient id="crew-skin" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffe3cb" />
        <stop offset="1" stopColor="#f9c5a0" />
      </linearGradient>
      <linearGradient id="crew-skin-warm" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fbd3ac" />
        <stop offset="1" stopColor="#eeb285" />
      </linearGradient>
      <linearGradient id="crew-vest" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffa04d" />
        <stop offset="1" stopColor="#f2722b" />
      </linearGradient>
      <linearGradient id="crew-teal" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#5fd0c0" />
        <stop offset="1" stopColor="#249c90" />
      </linearGradient>
      <linearGradient id="crew-lilac" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#c7b5ff" />
        <stop offset="1" stopColor="#8a6bf0" />
      </linearGradient>
      <linearGradient id="crew-card" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#e3f0ff" />
      </linearGradient>
      <pattern
        height="22"
        id="crew-stripes"
        patternUnits="userSpaceOnUse"
        width="22"
      >
        <rect fill="#ffffff" height="22" width="22" />
        <rect fill="#3f8fe6" height="10" width="22" />
      </pattern>
    </>
  );
}

function Face({
  skin,
  talking,
  blink = 0,
  children,
}: {
  skin: string;
  talking?: boolean;
  /** Offsets the blinking, so the crew does not blink all at once. */
  blink?: number;
  children?: ReactNode;
}) {
  return (
    <g>
      <circle cx="-49" cy="6" fill={skin} r="11" />
      <circle cx="49" cy="6" fill={skin} r="11" />
      <circle fill={skin} r="51" />
      <ellipse cx="-31" cy="18" fill="#ff7f95" opacity=".42" rx="10" ry="7" />
      <ellipse cx="31" cy="18" fill="#ff7f95" opacity=".42" rx="10" ry="7" />
      <g className="ocean-blink" style={{ animationDelay: `${blink}s` }}>
        <ellipse cx="-19" cy="0" fill={INK} rx="6.6" ry="8.6" />
        <ellipse cx="19" cy="0" fill={INK} rx="6.6" ry="8.6" />
        <circle cx="-16.6" cy="-3.4" fill="#fff" r="2.6" />
        <circle cx="21.4" cy="-3.4" fill="#fff" r="2.6" />
      </g>
      <path
        d="M-27-17q8-6 15-2M12-19q7-4 15 2"
        fill="none"
        opacity=".55"
        stroke={INK}
        strokeLinecap="round"
        strokeWidth="3.4"
      />
      <path
        d="M-3 10q3 3 6 0"
        fill="none"
        opacity=".35"
        stroke={INK}
        strokeLinecap="round"
        strokeWidth="3"
      />
      <g className={cn(talking && "ocean-talk")}>
        <path
          d="M-13 19h26q1.5 0 1.2 2C12 32 7 36 0 36S-12 32-14.2 21q-.3-2 1.2-2Z"
          fill="#9b2f4c"
        />
        <path d="M-8 32q8-7 16 0-3 4-8 4t-8-4Z" fill="#ff8a9c" />
        <path d="M-11 19h22l-1 4h-20Z" fill="#fff" />
      </g>
      {children}
    </g>
  );
}

/** A raised arm that waves while the figure talks. */
function Arm({
  side,
  sleeve,
  skin,
  talking,
  children,
}: {
  side: 1 | -1;
  sleeve: string;
  skin: string;
  talking?: boolean;
  children?: ReactNode;
}) {
  return (
    <g transform={`scale(${side} 1)`}>
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        // The shoulder is the pivot.
        style={{ transformOrigin: "40px 96px" }}
      >
        <path
          d="M40 98Q74 92 80 54"
          fill="none"
          stroke={skin}
          strokeLinecap="round"
          strokeWidth="19"
        />
        <path
          d="M40 98Q60 95 70 82"
          fill="none"
          stroke={sleeve}
          strokeLinecap="round"
          strokeWidth="25"
        />
        <circle cx="81" cy="48" fill={skin} r="14" />
        {children}
      </g>
    </g>
  );
}

/** A striped sailor shirt under an orange life vest. */
function VestBody({ shirt }: { shirt: string }) {
  return (
    <g>
      <path d="M-13 40h26v22h-26Z" fill="url(#crew-skin-warm)" opacity=".95" />
      <path d="M-52 190V96C-52 68-30 56 0 56S52 68 52 96v94Z" fill={shirt} />
      <path
        d="M-43 190V78C-36 64-26 58-17 57L0 84 17 57C26 58 36 64 43 78v112Z"
        fill="url(#crew-vest)"
      />
      <path
        d="M-37 82q3-9 11-13"
        fill="none"
        opacity=".55"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path d="M0 84v106" stroke="#fff" strokeOpacity=".7" strokeWidth="4" />
      <rect fill="#ffe08a" height="13" rx="4" width="30" x="-15" y="108" />
      <rect fill="#ffe08a" height="13" rx="4" width="30" x="-15" y="142" />
    </g>
  );
}

/** A boy with a tuft of brown hair. */
export function Boy({ talking }: FigureProps) {
  return (
    <g>
      <Arm
        side={-1}
        skin="url(#crew-skin)"
        sleeve="#3f8fe6"
        talking={talking}
      />
      <VestBody shirt="url(#crew-stripes)" />
      <Face blink={-1.2} skin="url(#crew-skin)" talking={talking}>
        <path
          d="M-54 0C-62-42-36-68 0-68c10 0 18 2 25 5 4-8 12-11 20-9-3 5-4 9-3 14C55-46 58-24 54 0 50-14 44-25 34-32 16-22-16-20-34-34-44-26-50-14-54 0Z"
          fill="#7a4a35"
        />
        <path
          d="M-34-46q14-12 32-12"
          fill="none"
          opacity=".35"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="6"
        />
      </Face>
    </g>
  );
}

/** A girl with two red pigtails. */
export function Girl({ talking }: FigureProps) {
  return (
    <g>
      <g fill="#b65a34">
        <path d="M-50 0C-84-8-92 26-74 46c4 5 10 3 11-3 2-14 8-22 17-27Z" />
        <path d="M50 0C84-8 92 26 74 46c-4 5-10 3-11-3-2-14-8-22-17-27Z" />
      </g>
      <Arm side={1} skin="url(#crew-skin)" sleeve="#ff8492" talking={talking} />
      <VestBody shirt="#ff8492" />
      <Face blink={-2.6} skin="url(#crew-skin)" talking={talking}>
        <path
          d="M-54 4C-62-44-34-68 0-68S62-44 54 4C50-18 34-34 0-44-34-34-50-18-54 4Z"
          fill="#c4673d"
        />
        <path
          d="M0-66v22"
          fill="none"
          opacity=".25"
          stroke="#5a2a14"
          strokeWidth="3"
        />
        <path
          d="M-38-38q12-16 28-19"
          fill="none"
          opacity=".4"
          stroke="#fff"
          strokeLinecap="round"
          strokeWidth="6"
        />
        <circle cx="-55" cy="2" fill="#ffc94d" r="9" />
        <circle cx="55" cy="2" fill="#ffc94d" r="9" />
      </Face>
    </g>
  );
}

/** The youngest: black hair under a sailor cap. */
export function Kid({ talking }: FigureProps) {
  return (
    <g>
      <path
        d="M-56 34C-66-40-36-62 0-62S66-40 56 34q-1 8-9 8h-94q-8 0-9-8Z"
        fill="#2f2a3d"
      />
      <Arm
        side={1}
        skin="url(#crew-skin-warm)"
        sleeve="#5cc48d"
        talking={talking}
      />
      <VestBody shirt="#5cc48d" />
      <Face blink={-3.7} skin="url(#crew-skin-warm)" talking={talking}>
        <path
          d="M-53-4C-54-40-32-56 0-56S54-40 53-4C50-14 47-20 43-24H-43c-4 4-7 10-10 20Z"
          fill="#2f2a3d"
        />
        {/* Sailor cap */}
        <path
          d="M-50-40C-66-66-34-88 4-86S66-64 50-40Z"
          fill="url(#crew-card)"
        />
        <path d="M-52-46Q0-62 52-46v14Q0-48-52-32Z" fill="#2f6fd0" />
        <path
          d="M-52-39Q0-55 52-39"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
        />
        <circle cx="4" cy="-87" fill="#ff5d6c" r="7" />
      </Face>
    </g>
  );
}

/** The speech therapist: a bun, glasses and a card with today's letter. */
export function Teacher({ talking, letter }: FigureProps) {
  return (
    <g>
      <circle cy="-70" fill="#4a2f2a" r="25" />
      <path
        d="M-22-78q8-12 22-13"
        fill="none"
        opacity=".35"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="M-56 26C-66-40-36-64 0-64S66-40 56 26C52 38 40 38 40 24H-40C-40 38-52 38-56 26Z"
        fill="#4a2f2a"
      />
      <path d="M-13 40h26v26h-26Z" fill="url(#crew-skin)" />
      <path
        d="M-58 270V104C-58 72-34 58 0 58S58 72 58 104v166Z"
        fill="url(#crew-teal)"
      />
      <path d="M-22 60 0 104 22 60Q12 57 0 57T-22 60Z" fill="#fff" />
      <path
        d="M-22 60-34 72-6 124 0 104ZM22 60 34 72 6 124 0 104Z"
        fill="#1f8a80"
      />
      <path
        d="M0 96l-9 12 9 34 9-34Z"
        fill="#ff7f8e"
        stroke="#ff7f8e"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="M-48 100q3-16 14-24"
        fill="none"
        opacity=".45"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth="6"
      />
      <Face blink={-0.4} skin="url(#crew-skin)" talking={talking}>
        <path
          d="M-54 6C-60-42-34-64 0-64S60-42 54 6C50-14 40-30 18-40-2-26-36-28-54 6Z"
          fill="#5c3a32"
        />
        <g fill="none" stroke="#e0503f" strokeWidth="4.5">
          <circle cx="-19" cy="1" r="16.5" />
          <circle cx="19" cy="1" r="16.5" />
          <path d="M-3 0q3-3 6 0M-35-2l-14-3M35-2l14-3" />
        </g>
        <circle cx="-50" cy="22" fill="#ffc94d" r="4.5" />
        <circle cx="50" cy="22" fill="#ffc94d" r="4.5" />
      </Face>
      {/* The arm with the letter card, over the jacket */}
      <Arm side={1} skin="url(#crew-skin)" sleeve="#249c90" talking={talking}>
        <g transform="translate(86 8) rotate(8)">
          <rect
            fill="url(#crew-card)"
            height="76"
            rx="14"
            stroke="#ffc94d"
            strokeWidth="6"
            width="64"
            x="-32"
            y="-42"
          />
          <text
            className="ocean-title"
            fill="#0b6fd0"
            fontSize="50"
            textAnchor="middle"
            y="15"
          >
            {letter}
          </text>
        </g>
        <path
          d="M72 46q8 8 18 0"
          fill="none"
          stroke="url(#crew-skin)"
          strokeLinecap="round"
          strokeWidth="13"
        />
      </Arm>
    </g>
  );
}
