import { useState } from "react";

import { getInitials } from "@/shared/lib/session";

interface UserAvatarProps {
  name?: string | null;
  src?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZES = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-lg",
  xl: "w-20 h-20 text-2xl",
} as const;

// Stable pleasant colour per person so the same client is always recognisable.
const PALETTE = [
  "bg-emerald-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-teal-500",
];

const colorFor = (name: string) => {
  let hash = 0;

  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;

  return PALETTE[Math.abs(hash) % PALETTE.length];
};

/** Photo when we have one, otherwise coloured initials — never a stock face. */
export const UserAvatar = ({
  name,
  src,
  size = "md",
  className = "",
}: UserAvatarProps) => {
  const [broken, setBroken] = useState(false);
  const base = `${SIZES[size]} rounded-full shrink-0 ${className}`;

  if (src && !broken) {
    return (
      <img
        alt={name ?? ""}
        className={`${base} object-cover`}
        loading="lazy"
        src={src}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={`${base} ${colorFor(name ?? "")} text-white font-semibold flex items-center justify-center`}
    >
      {getInitials(name)}
    </div>
  );
};
