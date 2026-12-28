import { existsSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

import kg from "@/shared/config/i18n/locales/kg.json";
import ru from "@/shared/config/i18n/locales/ru.json";

const lines = (text: string) => text.split("\n").length;

describe("voice clips", () => {
  it.each([
    ["ru", ru.landing.ocean],
    ["kg", kg.landing.ocean],
  ])("has a recording for every phrase in %s", (lang, ocean) => {
    const { ship, lanes } = ocean;
    const talkers = {
      sail: ship.abc,
      dolphin: ship.dolphin,
      boy: ship.boy,
      teacher: ship.teacher,
      girl: ship.girl,
      kid: ship.kid,
    };
    const clips = [
      "done",
      "bell",
      "treasure",
      "mission",
      "game-done",
      "breath-good",
      "breath-more",
      ...Object.keys(lanes.names),
      ...Object.entries(talkers).flatMap(([who, text]) =>
        Array.from({ length: lines(text) }, (_, i) => `${who}-${i + 1}`),
      ),
    ];

    expect(
      clips.filter((clip) => !existsSync(`public/voice/${lang}/${clip}.mp3`)),
    ).toEqual([]);
  });
});

describe("speak", () => {
  const players: HTMLAudioElement[] = [];

  beforeEach(() => {
    vi.resetModules();
    players.length = 0;
    vi.stubGlobal(
      "Audio",
      class {
        src = "";
        onended?: () => void;
        onerror?: () => void;
        play = () => Promise.resolve();
        pause = vi.fn();
        constructor() {
          players.push(this as unknown as HTMLAudioElement);
        }
      },
    );
  });

  it("tells a cut off phrase from the one heard to the end", async () => {
    const { speak } = await import("../voice");
    const first = vi.fn();
    const second = vi.fn();

    speak("ru/boy-1", first);
    const endOfFirst = players[0].onended as unknown as () => void;

    speak("ru/girl-1", second);
    endOfFirst();
    (players[0].onended as unknown as () => void)();

    expect(players).toHaveLength(1);
    expect(players[0].src).toBe("/voice/ru/girl-1.mp3");
    expect(first.mock.calls).toEqual([["cut"]]);
    expect(second.mock.calls).toEqual([["heard"]]);
  });

  it("says so when a recording cannot be played", async () => {
    const { speak } = await import("../voice");
    const done = vi.fn();

    speak("ru/none", done);
    (players[0].onerror as unknown as () => void)();

    expect(done.mock.calls).toEqual([["failed"]]);
  });
});
