/*
 * Recorded phrases of the crew, the sea animals, the games and the syllables.
 * They play only on a tap; a new phrase cuts off the one before.
 */

/** Heard to the end, cut off by another phrase, or could not be played. */
export type VoiceEnd = "heard" | "cut" | "failed";

/** How long a speech bubble stays after its phrase; unheard, it is read. */
export const BUBBLE_MS: Record<VoiceEnd, number> = {
  heard: 900,
  cut: 0,
  failed: 3600,
};

/** One player for the page: iOS lets it speak again after the first tap. */
let player: HTMLAudioElement | undefined;
let current: ((how: VoiceEnd) => void) | undefined;

/** Says /voice/<clip>.mp3 and tells once how the phrase ended. */
export function speak(clip: string, onEnd?: (how: VoiceEnd) => void) {
  const audio = (player ??= new Audio());
  const before = current;
  let over = false;

  const end = (how: VoiceEnd) => {
    if (over) return;
    over = true;
    if (current === end) current = undefined;
    onEnd?.(how);
  };

  current = end;
  before?.("cut");

  audio.onended = () => end("heard");
  audio.onerror = () => end("failed");
  audio.src = `/voice/${clip}.mp3`;
  audio.play().catch(() => end("failed"));
}

export function hush() {
  player?.pause();
  current?.("cut");
}
