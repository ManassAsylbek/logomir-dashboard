import type { ReactNode } from "react";

import { cn } from "@heroui/theme";

import { Dolphin } from "@/shared/ui/brand";

/*
 * The crew of the hero ship, drawn as vectors: a girl who listens to a shell,
 * a ship's boy at the helm, a little one in a raincoat with a paper boat, the
 * speech therapist with a letter card and the dolphin captain.
 *
 * People stand with the centre of the head at 0,0 and a head about 290 wide;
 * the ship scales, places and cuts them off at the rail. Heads look to the
 * right, a figure that looks to the left is mirrored.
 */

export interface FigureProps {
  /** Says something right now: the mouth and the things in the hands move. */
  talking?: boolean;
  /** Letter on the therapist's card. */
  letter?: string;
}

const PUPIL = "#071330";

/** Skin: gradient, flat shade, thin lines, nose and ear. */
const SKINS = {
  peach: { fill: "url(#crew-peach)", shade: "#f98f62", accent: "#ff7552" },
  honey: { fill: "url(#crew-honey)", shade: "#e08a55", accent: "#ee6c47" },
  tan: { fill: "url(#crew-tan)", shade: "#b9683f", accent: "#cf5a3b" },
} as const;

type Skin = (typeof SKINS)[keyof typeof SKINS];

/** Gradients shared by all figures; rendered once per drawing. */
export function CrewDefs() {
  return (
    <>
      {(
        [
          ["peach", "#ffc096", "#ffa878"],
          ["honey", "#ffc58f", "#f7a86c"],
          ["tan", "#dc8f5f", "#c97848"],
          ["ink", "#3a3160", "#1b1638"],
          ["blond", "#ffc94f", "#ee9d22"],
          ["auburn", "#c4512a", "#93331a"],
          ["plum", "#6d2f47", "#451a30"],
          ["yellow", "#ffd92f", "#ffb400"],
          ["red", "#ff6a4d", "#ec3a2e"],
          ["blue", "#3c97ff", "#0f6ae0"],
          ["teal", "#22c7b8", "#0c958f"],
          ["paper", "#ffffff", "#e8f2ff"],
          ["wood", "#d98842", "#a9581f"],
          ["shell", "#ffd9ef", "#ee86c2"],
          ["fin", "#79c0fd", "#3d95ec"],
        ] as const
      ).map(([id, from, to]) => (
        <linearGradient key={id} id={`crew-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
      <radialGradient id="crew-blush">
        <stop offset="0" stopColor="#ff5a4f" stopOpacity=".5" />
        <stop offset="1" stopColor="#ff5a4f" stopOpacity="0" />
      </radialGradient>
      <pattern
        height="44"
        id="crew-stripes"
        patternUnits="userSpaceOnUse"
        width="44"
      >
        <rect fill="#fff" height="44" width="44" />
        <rect fill="#2f7df0" height="20" width="44" />
      </pattern>
    </>
  );
}

/** Rounded lines: arms, fingers, lashes, strands. */
function Line({
  d,
  color,
  width = 5,
  opacity,
}: {
  d: string;
  color: string;
  width?: number;
  opacity?: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      opacity={opacity}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={width}
    />
  );
}

function Eye({
  x,
  y,
  rx,
  ry,
  gaze: [dx, dy],
  blink,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  gaze: readonly [number, number];
  blink: number;
}) {
  return (
    <g className="ocean-blink" style={{ animationDelay: `${blink}s` }}>
      <ellipse cx={x} cy={y} fill="#fff" rx={rx} ry={ry} />
      <ellipse
        cx={x + dx}
        cy={y + dy}
        fill={PUPIL}
        rx={rx * 0.64}
        ry={ry * 0.7}
      />
      <circle
        cx={x + dx - rx * 0.16}
        cy={y + dy - ry * 0.3}
        fill="#fff"
        r={rx * 0.22}
      />
    </g>
  );
}

const MOUTHS = {
  /** A wide happy smile. */
  wide: {
    shape: "M-24 62C6 78 54 74 86 50C92 92 68 128 34 129C0 129-24 100-24 62Z",
    teeth: "M-24 62C6 78 54 74 86 50C87 62 85 72 80 80C54 94 8 96-20 82Z",
    tongue:
      "M-2 114C14 98 50 96 66 108C58 122 46 129 34 129C20 129 7 124-2 114Z",
  },
  /** Teeth together, corners up: "s", "sh". */
  soft: {
    shape: "M-4 70C18 82 50 80 72 62C76 92 58 114 36 114C14 114-3 96-4 70Z",
    teeth: "M-4 70C18 82 50 80 72 62C73 72 71 80 67 86C48 95 16 96-1 86Z",
    tongue:
      "M12 106C22 97 46 96 56 104C50 111 43 114 36 114C27 114 19 111 12 106Z",
  },
} as const;

/** A head turned three quarters to the right. */
function Head({
  skin,
  hair,
  gaze = [6, 2],
  mouth = "wide",
  blink = 0,
  talking,
  children,
}: {
  skin: Skin;
  /** Colour of the brows. */
  hair: string;
  gaze?: readonly [number, number];
  mouth?: keyof typeof MOUTHS;
  /** Offsets the blinking, so the crew does not blink all at once. */
  blink?: number;
  talking?: boolean;
  /** Hair and hats over the face. */
  children?: ReactNode;
}) {
  const m = MOUTHS[mouth];

  return (
    <g>
      <path
        d="M-138-20C-140-112-75-162 5-162C86-162 129-112 131-48C132-28 129-12 127 2C148 22 152 62 134 93C109 133 58 154 10 152C-70 148-132 92-138-20Z"
        fill={skin.fill}
      />
      <circle cx="-52" cy="74" fill="url(#crew-blush)" r="50" />
      <circle cx="116" cy="62" fill="url(#crew-blush)" r="34" />
      <Eye blink={blink} gaze={gaze} rx={27} ry={38} x={-14} y={0} />
      <Eye blink={blink} gaze={gaze} rx={21} ry={35} x={86} y={-3} />
      <Line
        color={PUPIL}
        d="M-43-16C-36-46 6-48 15-16M65-18C70-44 101-44 108-20"
      />
      <path
        d="M-46-60C-36-80-8-84 12-71C17-66 13-59 8-60C-8-66-24-64-36-52C-43-47-50-53-46-60ZM74-73C89-84 109-79 115-62C104-67 92-67 80-63C73-62 69-69 74-73Z"
        fill={hair}
      />
      <path
        d="M46 38C54 26 78 25 82 35C82 47 62 53 52 49C45 47 43 42 46 38Z"
        fill={skin.accent}
      />
      <g className={cn(talking && "ocean-talk")}>
        <path d={m.shape} fill="#7d1230" />
        <path d={m.tongue} fill="#f5414e" />
        <path d={m.teeth} fill="#fff" />
      </g>
      {children}
    </g>
  );
}

function Ear({ skin }: { skin: Skin }) {
  return (
    <g>
      <ellipse
        cx="-130"
        cy="36"
        fill={skin.fill}
        rx="31"
        ry="39"
        transform="rotate(-8 -130 36)"
      />
      <path
        d="M-144 24C-130 9-113 21-120 36C-113 42-113 57-124 57C-133 56-137 46-133 38C-133 31-137 27-144 24Z"
        fill={skin.accent}
      />
    </g>
  );
}

/** Neck and shoulders down below the rail. */
function Torso({
  fill,
  skin,
  children,
}: {
  fill: string;
  skin: Skin;
  children?: ReactNode;
}) {
  return (
    <g>
      <path
        d="M-98 204C-60 176 60 176 98 204C142 236 158 340 164 720H-164C-158 340-142 236-98 204Z"
        fill={fill}
      />
      <path d="M-40 118H48V182C48 214-40 214-40 182Z" fill={skin.fill} />
      <path
        d="M-40 128C-10 156 26 160 48 152V174C18 184-22 172-40 152Z"
        fill={skin.shade}
      />
      {children}
    </g>
  );
}

/** The girl hears the sea in a shell: "sh-sh-sh". */
export function Girl({ talking }: FigureProps) {
  const skin = SKINS.honey;

  return (
    <g>
      {/* Two buns with ribbons, hair behind the head */}
      <g>
        <circle cx="-98" cy="-172" fill="url(#crew-ink)" r="62" />
        <circle cx="96" cy="-176" fill="url(#crew-ink)" r="56" />
        <Line
          color="#5b4f93"
          d="M-132-196C-122-216-100-222-84-216M70-204C80-218 98-222 112-216"
          width={10}
        />
        <Line
          color="#15102c"
          d="M-106-138C-118-160-112-186-90-196M104-140C116-160 112-184 94-194"
          opacity={0.6}
          width={7}
        />
      </g>
      <path
        d="M-156 20C-178-96-106-190 5-190C110-190 162-118 150-22C148 40 140 86 118 122L-104 142C-142 116-152 70-156 20Z"
        fill="url(#crew-ink)"
      />

      <Torso fill="url(#crew-paper)" skin={skin}>
        <path
          d="M98 204C142 236 158 340 164 720H90C104 520 110 330 70 190C82 194 90 198 98 204Z"
          fill="#c9ddf8"
        />
        {/* Sailor collar with a red bow */}
        <path
          d="M-104 208C-84 190-62 184-40 180L4 246 48 180C68 184 88 192 104 208C100 246 84 282 58 306L4 262-52 306C-80 282-98 246-104 208Z"
          fill="url(#crew-blue)"
        />
        <Line
          color="#fff"
          d="M-88 214C-82 244-70 268-52 288M90 214C86 244 76 268 60 288"
          width={7}
        />
        <path
          d="M4 262C-26 234-66 246-66 270C-66 298-26 298 4 272C34 298 72 298 72 270C72 246 34 234 4 262Z"
          fill="url(#crew-red)"
        />
        <path
          d="M-6 276L-34 344 0 326 8 278ZM14 276L44 340 14 326 2 280Z"
          fill="#d92f27"
        />
        <circle cx="4" cy="268" fill="#ff8a66" r="15" />
      </Torso>

      {/* "Listen!" says the hand on the right */}
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "110px 250px" }}
      >
        <Line color={skin.shade} d="M176 300L188 206" width={38} />
        <Line color="url(#crew-paper)" d="M112 246L176 306" width={64} />
        <Line color="#0f6ae0" d="M160 322L198 288" width={16} />
        <ellipse cx="190" cy="190" fill={skin.fill} rx="33" ry="31" />
        <Line color={skin.fill} d="M184 176L180 122" width={21} />
        <Line color={skin.fill} d="M164 196L152 176" width={19} />
        <Line
          color={skin.shade}
          d="M196 178C206 180 212 186 214 194M192 194C202 196 208 201 209 208"
        />
      </g>

      <g transform="rotate(-7)">
        <Head
          blink={-2.6}
          gaze={[-7, -6]}
          hair="#1b1638"
          mouth="soft"
          skin={skin}
          talking={talking}
        >
          <path
            d="M-150 14C-166-104-92-182 8-182C104-182 154-120 136-26C131-66 114-92 88-108C70-82 42-68 6-66C14-80 16-92 15-104C-18-70-68-48-112-40C-120-18-124 6-126 24C-136 32-148 26-150 14Z"
            fill="url(#crew-ink)"
          />
          <path
            d="M15-104C-18-70-68-48-112-40C-92-62-60-84-26-96C-10-102 4-106 15-104Z"
            fill="#120e28"
          />
          <Line
            color="#6a5ca8"
            d="M-96-112C-66-146-20-160 24-156"
            opacity={0.85}
            width={11}
          />
        </Head>
        <path
          d="M-138-126C-126-146-88-150-66-136L-74-110C-92-122-116-118-126-104ZM62-142C80-154 118-150 130-132L122-108C108-124 86-128 68-118Z"
          fill="url(#crew-red)"
        />
      </g>

      {/* The shell at the ear */}
      <Line
        color={skin.fill}
        d="M-206 300C-222 236-212 176-186 122"
        width={46}
      />
      <Line
        color={skin.shade}
        d="M-190 306C-204 246-198 186-172 134"
        opacity={0.6}
        width={12}
      />
      <Line color="url(#crew-paper)" d="M-112 250L-200 312" width={68} />
      <Line color="#0f6ae0" d="M-228 292L-196 340" width={16} />
      <g className={cn(talking && "ocean-toy")}>
        <path
          d="M-236-96C-216-100-204-88-200-70C-176-88-148-82-142-58C-110-58-90-28-97 8C-104 58-134 106-178 152C-188 142-194 132-196 120C-236 98-256 52-244 12C-258-4-256-26-244-38C-258-54-254-82-236-96Z"
          fill="url(#crew-shell)"
        />
        <path
          d="M-97 8C-104 58-134 106-178 152C-188 142-194 132-196 120C-176 78-146 28-97 8Z"
          fill="#c24a8c"
        />
        <path
          d="M-104 34C-114 72-140 110-176 144C-182 138-186 130-188 122C-168 88-142 52-104 34Z"
          fill="#ff9fb8"
        />
        <Line
          color="#d765a8"
          d="M-244-38C-224-44-208-54-200-70M-244 12C-204 4-160-22-142-58M-230 76C-186 58-132 28-99-12"
          width={9}
        />
        <Line
          color="#fff"
          d="M-222-14C-206-20-192-28-180-38M-222 40C-204 34-186 24-172 14"
          opacity={0.85}
          width={9}
        />
      </g>
      <path
        d="M-222 104C-232 84-216 70-200 78L-150 100C-136 108-142 124-156 122C-146 132-154 146-168 142C-166 154-178 162-190 156C-212 148-218 126-222 104Z"
        fill={skin.fill}
      />
      <Line color={skin.shade} d="M-156 122L-186 110M-168 142L-194 130" />
    </g>
  );
}

/** The ship's boy steers: "r-r-r", like the engine. */
export function Boy({ talking }: FigureProps) {
  const skin = SKINS.peach;

  return (
    <g transform="scale(-1 1)">
      <Torso fill="url(#crew-stripes)" skin={skin}>
        <path
          d="M-98 204C-60 176 60 176 98 204C142 236 158 340 164 720H92C108 500 104 320 62 188C-10 176-70 184-98 204Z"
          fill="#0b3b86"
          opacity=".14"
        />
        <path
          d="M-44 176C-20 214 30 214 52 176L72 188C46 244-40 244-66 188Z"
          fill="url(#crew-yellow)"
        />
        <path d="M-2 226L-28 282 6 266 30 286 20 224Z" fill="#f09a00" />
      </Torso>

      {/* Hair at the back, bandana tails */}
      <path
        d="M-134-40C-168-14-172 58-146 96C-128 104-112 92-110 70Z"
        fill="#d98718"
      />
      <path
        d="M-140-62C-184-92-226-84-250-52C-218-48-186-44-146-40ZM-142-56C-180-46-212-14-214 26C-184 16-158-8-134-34Z"
        fill="url(#crew-red)"
      />
      <path
        d="M-142-56C-180-46-212-14-214 26C-194 2-170-18-138-44Z"
        fill="#c42822"
      />

      <g transform="rotate(5)">
        <Head
          blink={-1.2}
          gaze={[7, 5]}
          hair="#b86f12"
          skin={skin}
          talking={talking}
        >
          <g fill="#ee8453">
            <circle cx="-44" cy="58" r="5" />
            <circle cx="-26" cy="68" r="5" />
            <circle cx="-54" cy="76" r="5" />
            <circle cx="112" cy="50" r="4.5" />
            <circle cx="122" cy="64" r="4.5" />
          </g>
          {/* Fringe under the bandana */}
          <path
            d="M-134-70C-70-112 62-116 130-72C126-56 114-46 100-46C104-56 103-64 98-72C80-50 54-42 30-46C40-56 44-66 43-76C14-48-30-40-62-48C-50-56-44-66-44-76C-72-56-94-36-106-10C-114 8-128 6-134-12Z"
            fill="url(#crew-blond)"
          />
          <path
            d="M-146-50C-164-138-94-198 6-198C106-198 154-134 138-60C70-104-72-106-146-50Z"
            fill="url(#crew-red)"
          />
          <path
            d="M138-60C70-104-72-106-146-50C-149-62-150-74-148-84C-76-134 68-134 142-88C142-78 140-68 138-60Z"
            fill="#c42822"
          />
          <g fill="#fff">
            <circle cx="-88" cy="-136" r="10" />
            <circle cx="-34" cy="-166" r="10" />
            <circle cx="-22" cy="-128" r="8" />
            <circle cx="32" cy="-150" r="10" />
            <circle cx="84" cy="-160" r="8" />
            <circle cx="96" cy="-122" r="10" />
          </g>
          <Ear skin={skin} />
        </Head>
      </g>

      {/* The helm */}
      <g
        className={cn(talking && "ocean-helm")}
        style={{ transformOrigin: "0px 344px" }}
      >
        <g transform="translate(0 344)">
          {[0, 45, 90, 135].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0-92V92" stroke="#a9581f" strokeWidth="17" />
              <Line color="#8a4415" d="M0-104V-132M0 104V132" width={23} />
              <Line color="#c97a38" d="M-4-106V-130M-4 106V130" width={8} />
            </g>
          ))}
          <circle
            fill="none"
            r="86"
            stroke="url(#crew-wood)"
            strokeWidth="27"
          />
          <circle
            fill="none"
            opacity=".55"
            r="92"
            stroke="#ffc27a"
            strokeDasharray="150 430"
            strokeDashoffset="-300"
            strokeLinecap="round"
            strokeWidth="7"
          />
          <circle fill="url(#crew-yellow)" r="30" />
          <circle fill="#f09a00" r="12" />
        </g>
      </g>

      {/* Hands on the helm */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <Line color={skin.fill} d="M156 316L98 284" width={42} />
          <Line color="url(#crew-blue)" d="M104 244L160 312" width={62} />
          <Line color="#fff" d="M146 328L186 294" width={14} />
          <ellipse
            cx="80"
            cy="280"
            fill={skin.fill}
            rx="33"
            ry="29"
            transform="rotate(24 80 280)"
          />
          <Line
            color={skin.shade}
            d="M60 270L76 262M56 284L74 276M60 298L76 290"
          />
        </g>
      ))}
    </g>
  );
}

/** The little one in a raincoat floats a paper boat: "l-l-l", "lodka". */
export function Kid({ talking }: FigureProps) {
  const skin = SKINS.tan;

  return (
    <g transform="scale(-1 1)">
      <path
        d="M-142-30C-166 20-158 90-118 116L-84 60Z"
        fill="url(#crew-auburn)"
      />
      <Torso fill="url(#crew-yellow)" skin={skin}>
        <path
          d="M98 204C142 236 158 340 164 720H86C106 520 108 330 66 190C80 194 90 198 98 204Z"
          fill="#ee9b00"
        />
        <path
          d="M-104 210C-84 188-58 180-42 178C-28 206 36 206 50 178C66 180 90 188 106 210C96 238 60 252 4 252S-92 238-104 210Z"
          fill="#ffe667"
        />
        <Line color="#ee9b00" d="M4 252V720" width={7} />
      </Torso>

      <g transform="rotate(4)">
        <Head
          blink={-3.7}
          gaze={[5, 7]}
          hair="#7a2a14"
          skin={skin}
          talking={talking}
        >
          <path
            d="M-134-70C-60-112 66-112 128-76C126-58 116-48 102-46C105-58 102-66 96-72C74-50 44-44 16-48C26-56 30-66 28-74C-2-50-40-42-72-48C-96-36-108-10-114 26C-134 14-142-36-134-70Z"
            fill="url(#crew-auburn)"
          />
          <Ear skin={skin} />
          {/* Fisherman's hat */}
          <g transform="translate(2 -34)">
            <path
              d="M-134-62C-150-160-84-214 6-214C98-214 146-156 130-70C62-104-62-104-134-62Z"
              fill="url(#crew-yellow)"
            />
            <path
              d="M130-70C146-156 98-214 6-214C52-198 86-150 84-92C100-88 116-80 130-70Z"
              fill="#f5a800"
            />
            <Line
              color="#fff2a8"
              d="M-104-122C-96-158-66-182-34-190"
              width={12}
            />
            <path
              d="M-204 6C-206-54-104-108 10-108C104-108 172-80 178-38C179-18 156-18 134-32C68-70-54-70-126-16C-150 4-202 34-204 6Z"
              fill="#ffc414"
            />
            <path
              d="M-204 6C-196 16-160-8-134-28C-60-84 74-86 150-38C162-31 174-26 178-38C179-18 156-18 134-32C68-70-54-70-126-16C-150 4-202 34-204 6Z"
              fill="#e99300"
            />
          </g>
        </Head>
      </g>

      {/* Paper boat in both hands */}
      <g className={cn(talking && "ocean-toy")}>
        <path d="M4 212L78 318H-70Z" fill="#fff" />
        <path d="M4 212L78 318H4Z" fill="#cfe2fb" />
        <path d="M-134 306L4 326 142 306 96 392H-88Z" fill="url(#crew-paper)" />
        <path d="M4 326L142 306 96 392H4Z" fill="#c3d9f7" />
        <Line color="#a9c5ec" d="M4 326V390M-134 306L4 326 142 306" width={4} />
        <path d="M4 214V166L50 184 4 200Z" fill="url(#crew-red)" />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(4 0) scale(${side} 1)`}>
          <Line
            color="url(#crew-yellow)"
            d="M112 250C152 290 156 340 128 372"
            width={64}
          />
          <Line color="#e99300" d="M102 346L142 392" width={14} />
          <ellipse
            cx="98"
            cy="380"
            fill={skin.fill}
            rx="33"
            ry="27"
            transform="rotate(-24 98 380)"
          />
          <Line color={skin.shade} d="M72 376L90 368M76 390L94 382" />
        </g>
      ))}
    </g>
  );
}

/** The speech therapist shows today's letter. */
export function Teacher({ talking, letter }: FigureProps) {
  const skin = SKINS.peach;

  return (
    <g>
      <g transform="scale(-1 1)">
        {/* Bob behind the head */}
        <path
          d="M-160 40C-186-104-108-196 6-196C116-196 170-120 154-8C152 44 156 96 134 134C118 154 94 148 88 126L-84 138C-88 168-122 178-144 158C-168 126-158 82-160 40Z"
          fill="url(#crew-plum)"
        />
        <path
          d="M-108 60C-104 104-104 150-122 168C-112 168-90 164-84 138L88 126C76 96 40 80-20 74Z"
          fill="#2f1122"
        />

        <Torso fill="url(#crew-stripes)" skin={skin}>
          {/* Open cardigan */}
          <path
            d="M-44 182C-70 184-92 196-102 206C-146 240-160 340-166 720H-34C-28 500-30 330-66 232C-58 214-50 198-44 182Z"
            fill="url(#crew-teal)"
          />
          <path
            d="M52 182C76 186 94 196 104 206C146 240 160 340 166 720H54C52 500 54 330 80 232C70 216 60 200 52 182Z"
            fill="url(#crew-teal)"
          />
          <path
            d="M-44 182C-62 184-76 190-86 196C-78 214-68 226-58 236L-34 720H-60L-66 232C-58 214-50 198-44 182ZM52 182C70 186 82 190 92 196C88 214 80 226 74 236L54 720H78L80 232C70 216 60 200 52 182Z"
            fill="#0a7a78"
          />
          <circle cx="4" cy="238" fill="#ffc600" r="13" />
          <Line
            color="#ffc600"
            d="M-34 188C-22 212-10 226 4 230C18 226 32 212 42 188"
            width={4}
          />
        </Torso>

        <g transform="translate(2 -4) rotate(4) scale(.96)">
          <Head
            blink={-0.4}
            gaze={[7, 3]}
            hair="#451a30"
            skin={skin}
            talking={talking}
          >
            <g fill="none" stroke="#ff5436" strokeWidth="9">
              <ellipse cx="-14" cy="2" rx="45" ry="49" />
              <ellipse cx="88" cy="0" rx="36" ry="46" />
              <path
                d="M31-4C38-12 46-12 52-4M-59-6L-116 4"
                strokeLinecap="round"
              />
            </g>
            <Ear skin={skin} />
            <circle cx="-136" cy="86" fill="#ffc600" r="11" />
            <path
              d="M-140 26C-172-108-88-192 14-192C116-192 160-120 140-14C132-60 114-96 82-120C40-84-36-62-100-56C-116-34-120-8-122 10C-130 12-138 16-140 26Z"
              fill="url(#crew-plum)"
            />
            <path
              d="M82-120C40-84-36-62-100-56C-60-76-14-98 24-126C44-140 66-136 82-120Z"
              fill="#2f1122"
            />
            <Line
              color="#a65574"
              d="M-104-104C-76-146-28-168 24-166"
              opacity={0.9}
              width={12}
            />
          </Head>
        </g>
      </g>

      {/* The arm with the letter card */}
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "-108px 250px" }}
      >
        <Line color={skin.fill} d="M-196 316L-216 214" width={42} />
        <g transform="translate(-226 78) rotate(-9)">
          <rect
            fill="url(#crew-paper)"
            height="216"
            rx="32"
            stroke="#ffc600"
            strokeWidth="13"
            width="178"
            x="-89"
            y="-108"
          />
          <text
            className="ocean-title"
            fill="#ff5436"
            fontSize="164"
            textAnchor="middle"
            y="58"
          >
            {letter}
          </text>
        </g>
        <Line color="url(#crew-teal)" d="M-108 250L-192 320" width={72} />
        <Line color="#0a7a78" d="M-222 312L-178 350" width={16} />
        <path
          d="M-250 214C-256 192-238 180-222 186L-186 196C-172 202-176 218-190 216C-180 224-184 238-198 236C-196 248-206 254-218 250C-238 246-248 232-250 214Z"
          fill={skin.fill}
        />
        <Line color={skin.shade} d="M-190 216L-218 210M-198 236L-220 229" />
      </g>
    </g>
  );
}

/** The captain: the dolphin of the logo with a scarf and a spyglass. */
export function Captain({ talking }: FigureProps) {
  return (
    <g>
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "880px 600px" }}
      >
        {/* Spyglass */}
        <g transform="translate(1092 470) rotate(24)">
          <rect fill="#b87a10" height="96" rx="10" width="62" x="-31" y="6" />
          <rect
            fill="url(#crew-yellow)"
            height="150"
            rx="10"
            width="86"
            x="-43"
            y="-140"
          />
          <rect fill="#f09a00" height="150" rx="6" width="26" x="17" y="-140" />
          <rect
            fill="url(#crew-yellow)"
            height="130"
            rx="12"
            width="112"
            x="-56"
            y="-262"
          />
          <rect fill="#f09a00" height="130" rx="8" width="34" x="22" y="-262" />
          <rect
            fill="#a9581f"
            height="26"
            rx="13"
            width="132"
            x="-66"
            y="-276"
          />
          <rect
            fill="#a9581f"
            height="22"
            rx="11"
            width="104"
            x="-52"
            y="-142"
          />
          <rect fill="#a9581f" height="22" rx="11" width="78" x="-39" y="86" />
          <ellipse cx="0" cy="-276" fill="#bfe8ff" rx="52" ry="12" />
        </g>
        <path
          d="M800 590C880 580 960 540 1000 462C1022 420 1090 404 1112 436C1130 500 1040 660 860 740Z"
          fill="url(#crew-fin)"
        />
        <path
          d="M1112 436C1130 500 1040 660 860 740L850 710C980 640 1070 540 1112 436Z"
          fill="#2272d0"
        />
      </g>
      <Dolphin height="996" width="906" x="60" y="38" />
      {/* Scarf */}
      <path
        d="M420 704C350 676 268 700 214 752C276 776 366 776 432 744ZM430 724C376 768 340 830 336 896C396 876 446 812 468 756Z"
        fill="#d92f27"
      />
      <path
        d="M392 662C470 730 600 756 720 716C820 681 890 616 926 540C952 566 956 602 950 642C900 732 820 792 720 817C610 844 500 817 425 747C405 724 390 692 392 662Z"
        fill="url(#crew-red)"
      />
      <path
        d="M426 712C520 786 650 800 760 758"
        fill="none"
        opacity=".55"
        stroke="#c42822"
        strokeLinecap="round"
        strokeWidth="13"
      />
      <ellipse
        cx="430"
        cy="722"
        fill="#ff8a66"
        rx="42"
        ry="36"
        transform="rotate(28 430 722)"
      />
    </g>
  );
}
