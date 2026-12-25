import type { ReactNode, SVGProps } from "react";

import { useId } from "react";

export type DolphinAccessory = "none" | "cap" | "bow";

interface DolphinProps extends SVGProps<SVGSVGElement> {
  /** Sailor cap (boy, default look of the app) or a bow (girl). */
  accessory?: DolphinAccessory;
}

const ACCESSORIES: Record<DolphinAccessory, ReactNode> = {
  none: null,
  cap: (
    <>
      <path
        d="M526 122v60c-66 30-142 46-214 44l-20-54z"
        fill="#1150b8"
        stroke="#1150b8"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M302 197c76 5 154-13 223-47"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
      />
      <path
        d="M292 183c-24-4-38-18-38-36 2-40 76-72 170-85 74-10 126 4 127 36 0 14-11 22-26 28-72 35-152 58-233 57Z"
        fill="#fff"
      />
      <circle cx="391" cy="69" fill="#fc4a4a" r="20" />
    </>
  ),
  bow: (
    <>
      <path
        d="M408 160c-40-32-108-46-124-4-10 38 24 62 60 60 26-2 50-18 66-34Z"
        fill="#ff4f9e"
      />
      <path
        d="M440 150c26-50 82-84 107-58 23 36-3 80-37 87-26 6-52 0-68-4Z"
        fill="#ff4f9e"
      />
      <path
        d="M307 172c6-26 48-26 80-10M448 146c22-32 58-46 84-28"
        fill="none"
        stroke="#ffa3cd"
        strokeLinecap="round"
        strokeWidth="11"
      />
      <circle cx="425" cy="167" fill="#d1247f" r="28" />
    </>
  ),
};

/** The dolphin from the logo and the mobile app, drawn as a vector. */
export function Dolphin({ accessory = "cap", ...props }: DolphinProps) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;

  return (
    <svg aria-hidden="true" fill="none" viewBox="60 38 906 996" {...props}>
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}body`}
          x1="250"
          x2="880"
          y1="230"
          y2="900"
        >
          <stop stopColor="#7cc1fd" />
          <stop offset=".5" stopColor="#3c97ee" />
          <stop offset="1" stopColor="#1f6fcc" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}fin`}
          x1="600"
          x2="830"
          y1="110"
          y2="290"
        >
          <stop stopColor="#3a92ea" />
          <stop offset="1" stopColor="#2272d0" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}tail`}
          x1="220"
          x2="330"
          y1="750"
          y2="1010"
        >
          <stop stopColor="#3a90e8" />
          <stop offset="1" stopColor="#1f6fcc" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}hand`}
          x1="660"
          x2="830"
          y1="610"
          y2="810"
        >
          <stop stopColor="#75bdfd" />
          <stop offset="1" stopColor="#3f97ec" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}beak`}
          x1="150"
          x2="250"
          y1="410"
          y2="540"
        >
          <stop stopColor="#73bbfb" />
          <stop offset="1" stopColor="#4099ec" />
        </linearGradient>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}belly`}
          x1="330"
          x2="640"
          y1="560"
          y2="960"
        >
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#e1eefa" />
        </linearGradient>
        <radialGradient cx=".55" cy=".72" id={`${id}eye`} r=".6">
          <stop stopColor="#2b6499" />
          <stop offset="1" stopColor="#0c2540" />
        </radialGradient>
        <radialGradient id={`${id}blush`}>
          <stop stopColor="#ff8aa0" />
          <stop offset=".55" stopColor="#ff9db0" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffb3c1" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Far side: fin, tail, back fin, eye */}
      <path
        d="M445 706c-8 54 8 104 40 123 30-1 48-20 52-47 0-40-46-62-92-76Z"
        fill="#1d6dca"
      />
      <path
        d="M212 757c18-14 54-15 82-11 72 10 108 76 106 154l-8 66C340 1012 290 1026 238 1025c-44-1-76-14-87-39 8-9 20-13 30-24 14-34 44-58 99-62-34-26-26-66-42-104-8-18-24-24-26-39Z"
        fill={url("tail")}
      />
      <path
        d="M532 184c56-64 142-90 232-85 62 4 96 24 91 52-6 26-46 40-58 78-5 18-3 40-1 62-66-60-160-104-264-107Z"
        fill={url("fin")}
      />
      <path
        d="M197 349c-19 4-32 34-32 61l23 3c6-22 9-42 9-64Z"
        fill="#0d2b45"
      />
      <circle cx="184" cy="366" fill="#fff" r="6" />

      {/* Body */}
      <path
        d="M200 425c-2-150 120-245 330-245 240 0 425 195 425 440 0 222-164 398-375 398-90 0-165-26-200-62-18-20-28-34-34-52 118-8 190-62 190-124 0-60-80-100-160-120L200 560Z"
        fill={url("body")}
      />
      <path
        d="M826 335c84 74 129 176 129 285 0 158-84 294-210 361 104-92 148-228 148-371 0-104-24-196-67-275Z"
        fill="#1b66c2"
        opacity=".42"
      />
      <path
        d="M257 300c8-62 130-112 268-101-104 10-186 56-225 116-15 18-45 12-43-15Z"
        fill="#fff"
        opacity=".28"
      />

      {/* Face and belly */}
      <path
        d="M205 520c-16 24-22 62-22 92 0 34 30 46 118 43 48 14 96 42 139 53 60 16 95 40 95 74 0 66-88 116-190 123 74 36 154 54 236 52 100-3 152-74 154-157-52-40-84-104-84-176-16-70-72-126-152-126-44 0-88-2-134 22Z"
        fill={url("belly")}
      />
      <path
        d="M205 538c-12 30-10 62 6 82 74 8 114-32 142-96l-60-10Z"
        fill="#b52b46"
      />
      <path
        d="M213 619c14-38 48-60 92-64 12-1 16 6 12 16-18 30-52 48-84 49Z"
        fill="#ff7b8a"
      />
      <path
        d="M196 413c-48-6-108-6-122 27-7 18-2 32 6 41 40 18 96 56 160 59 50 2 90-8 126-22-34-20-44-42-64-66-24-28-66-36-106-39Z"
        fill={url("beak")}
      />
      <path
        d="M78 481c42 18 98 56 162 59 50 2 90-8 126-22"
        stroke="#1a5cae"
        strokeLinecap="round"
        strokeWidth="7"
      />
      <ellipse
        cx="131"
        cy="438"
        fill="#fff"
        opacity=".38"
        rx="32"
        ry="12"
        transform="rotate(4 131 438)"
      />

      {/* Eye, brow, cheek */}
      <ellipse cx="522" cy="561" fill={url("blush")} rx="82" ry="68" />
      <ellipse cx="455" cy="444" fill="#fff" rx="53" ry="57" />
      <ellipse cx="440" cy="448" fill={url("eye")} rx="48" ry="56" />
      <circle cx="429" cy="426" fill="#fff" r="17" />
      <circle cx="458" cy="474" fill="#fff" opacity=".75" r="8.5" />
      <path
        d="M464 316c22-9 42 2 52 23"
        stroke="#0d2b45"
        strokeLinecap="round"
        strokeWidth="9"
      />

      {/* Near fin */}
      <path
        d="M652 614c50-22 108-4 148 42 36 42 50 96 47 150-1 8-6 11-16 10-34-2-68-10-96-20-52-42-98-96-83-182Z"
        fill={url("hand")}
        stroke="#3a8ee4"
        strokeWidth="3"
      />

      {ACCESSORIES[accessory]}
    </svg>
  );
}
