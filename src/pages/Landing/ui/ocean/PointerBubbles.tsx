import type { RefObject } from "react";

import { useEffect, useRef } from "react";

/*
 * Interactive water over the whole sea:
 *  - a mouse leaves a trail of small bubbles;
 *  - a click or tap on the water sends out rings and a burst of bubbles,
 *    some of them carrying the sounds a speech therapist works on.
 * One canvas, and the frame loop runs only while there is something to draw.
 */

const SOUNDS = ["А", "О", "У", "Ы", "Р", "Л", "Ш", "С", "М", "Ж", "Ч", "З"];

/** Clicks on these keep their own meaning: no splash. */
const CONTROLS = "a, button, input, textarea, select, label, [role='button']";

interface Particle {
  kind: "bubble" | "ring";
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  life: number;
  sound?: string;
  wobble: number;
}

export function PointerBubbles({
  areaRef,
}: {
  areaRef: RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const parts: Particle[] = [];
    // The page's own font, so the letters match the headings.
    const family = getComputedStyle(canvas).fontFamily || "system-ui";
    let raf = 0;
    let last = 0;
    let lastTrail = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };

    const overWater = (y: number) => {
      const area = areaRef.current?.getBoundingClientRect();

      return !!area && y >= area.top && y <= area.bottom;
    };

    const drawBubble = (p: Particle, fade: number) => {
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.38, p.y - p.r * 0.38, p.r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();

      if (p.sound) {
        ctx.fillStyle = "#ffffff";
        ctx.font = `800 ${Math.round(p.r * 1.05)}px ${family}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.sound, p.x, p.y + p.r * 0.06);
      }
    };

    const tick = (now: number) => {
      // Frame-rate independent: 1 = one 60 fps frame.
      const dt = last ? Math.min(3, (now - last) / 16.67) : 1;

      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];

        p.age += dt;
        if (p.age >= p.life) {
          parts.splice(i, 1);
          continue;
        }
        // A delayed ring waits with a negative age: nothing to draw yet.
        if (p.age < 0) continue;
        const k = p.age / p.life;

        if (p.kind === "bubble") {
          p.vy -= 0.035 * dt;
          p.vx *= 0.96;
          p.x += (p.vx + Math.sin(p.age / 9 + p.wobble) * 0.35) * dt;
          p.y += p.vy * dt;
          drawBubble(p, k < 0.75 ? 1 : (1 - k) / 0.25);
        } else {
          const radius = Math.max(0, p.r + k * 70);

          ctx.globalAlpha = (1 - k) * 0.8;
          ctx.lineWidth = 2.5 * (1 - k) + 0.5;
          ctx.strokeStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, radius, radius * 0.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      if (parts.length) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        last = 0;
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || parts.length > 140) return;
      if (e.timeStamp - lastTrail < 40 || !overWater(e.clientY)) return;
      lastTrail = e.timeStamp;
      parts.push({
        kind: "bubble",
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + 6,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -0.6 - Math.random() * 0.6,
        r: 2.5 + Math.random() * 4.5,
        age: 0,
        life: 70 + Math.random() * 40,
        wobble: Math.random() * 6,
      });
      wake();
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;

      if (target?.closest(CONTROLS) || !overWater(e.clientY)) return;
      if (window.getSelection()?.toString()) return;

      for (const delay of [0, 9]) {
        parts.push({
          kind: "ring",
          x: e.clientX,
          y: e.clientY,
          vx: 0,
          vy: 0,
          r: 6,
          age: -delay,
          life: 55,
          wobble: 0,
        });
      }
      for (let i = 0; i < 9; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const speed = 2 + Math.random() * 3.5;
        const withSound = i < 3;

        parts.push({
          kind: "bubble",
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: withSound ? 13 + Math.random() * 5 : 3 + Math.random() * 6,
          age: 0,
          life: withSound ? 110 + Math.random() * 30 : 60 + Math.random() * 40,
          sound: withSound
            ? SOUNDS[Math.floor(Math.random() * SOUNDS.length)]
            : undefined,
          wobble: Math.random() * 6,
        });
      }
      wake();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
    };
  }, [areaRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
