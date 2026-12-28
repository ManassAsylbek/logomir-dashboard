import { cn } from "@heroui/theme";
import { useId } from "react";

/*
 * Pieces of the app's start screen: sun, clouds, waves, fish, a balloon.
 * All of them are decoration, hidden from screen readers.
 */

interface PieceProps {
  className?: string;
}

export const Sun = ({ className }: PieceProps) => (
  <div
    aria-hidden="true"
    className={cn(
      "rounded-full bg-[#ffd21f] shadow-[0_0_70px_44px_rgba(255,236,130,0.5)]",
      className,
    )}
  />
);

export const Cloud = ({ className }: PieceProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="currentColor"
    viewBox="0 0 298 190"
  >
    <ellipse cx="149" cy="139" rx="149" ry="50" />
    <circle cx="84" cy="106" r="57" />
    <circle cx="170" cy="78" r="78" />
    <circle cx="243" cy="115" r="49" />
  </svg>
);

export const Balloon = ({ className }: PieceProps) => {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 220 720"
    >
      <defs>
        <radialGradient cx=".38" cy=".3" id={id} r=".8">
          <stop stopColor="#ffe066" />
          <stop offset=".55" stopColor="#ffcf1c" />
          <stop offset="1" stopColor="#ffa800" />
        </radialGradient>
      </defs>
      <path
        d="M111 240c0 110 14 130 2 208-14 84-86 126-94 214-3 30 6 40-1 58"
        stroke="#fc4f7e"
        strokeLinecap="round"
        strokeWidth="6"
      />
      <path d="m111 220-17 24h34z" fill="#ffa800" />
      <ellipse cx="111" cy="115" fill={`url(#${id})`} rx="104" ry="113" />
      <ellipse
        cx="70"
        cy="62"
        fill="#fff"
        opacity=".6"
        rx="21"
        ry="32"
        transform="rotate(28 70 62)"
      />
    </svg>
  );
};

export const Fish = ({
  className,
  color = "#ffb300",
  fin = "#ff7a1a",
}: PieceProps & { color?: string; fin?: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    viewBox="0 0 142 84"
  >
    <path d="M106 48 142 16v62Z" fill={fin} />
    <path d="M50 14c10-18 36-18 42 4Z" fill={fin} />
    <ellipse cx="57" cy="47" fill={color} rx="57" ry="35" />
    <path
      d="M62 26c10 12 10 28 0 42"
      stroke="#fff"
      strokeLinecap="round"
      strokeOpacity=".6"
      strokeWidth="4"
    />
    <circle cx="27" cy="41" fill="#fff" r="10" />
    <circle cx="27" cy="41" fill="#12304d" r="5" />
    <path
      d="M10 59c8 5 14 5 21 0"
      stroke="#12304d"
      strokeLinecap="round"
      strokeWidth="3.5"
    />
  </svg>
);

/**
 * One row of water: a repeated crest with solid colour below it. The tile
 * starts above the picture, otherwise its lower edge shows as a hairline.
 */
export const Wave = ({
  className,
  color,
  period = 520,
  crest = 34,
}: PieceProps & { color: string; period?: number; crest?: number }) => {
  const id = useId();
  const p = period;

  return (
    <svg
      aria-hidden="true"
      className={cn("absolute inset-x-0 bottom-0 w-full", className)}
    >
      <defs>
        <pattern
          height="150%"
          id={id}
          patternUnits="userSpaceOnUse"
          width={p}
          y={-8}
        >
          <path
            d={`M0 ${crest / 2}C${p * 0.17} ${-crest * 0.17} ${p * 0.33} ${-crest * 0.17} ${p / 2} ${crest / 2}S${p * 0.83} ${crest * 1.17} ${p} ${crest / 2}V2000H0Z`}
            fill={color}
            transform="translate(0 8)"
          />
        </pattern>
      </defs>
      <rect fill={`url(#${id})`} height="100%" width="100%" />
    </svg>
  );
};
