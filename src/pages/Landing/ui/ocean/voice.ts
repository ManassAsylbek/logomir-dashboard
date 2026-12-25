/*
 * Recorded phrases of the crew, the sea animals and the syllables. Plays only
 * on a tap; a new phrase cuts off the one before.
 */

/** One player for the page: iOS lets it speak again after the first tap. */
let player: HTMLAudioElement | undefined;
let turn = 0;

/**
 * Says /voice/<clip>.mp3. `onDone` tells whether it was heard to the end; it
 * stays silent when another phrase takes over.
 */
export function speak(clip: string, onDone?: (heard: boolean) => void) {
  const mine = ++turn;
  const audio = (player ??= new Audio());
  let over = false;

  const done = (heard: boolean) => {
    if (over || mine !== turn) return;
    over = true;
    onDone?.(heard);
  };

  audio.onended = () => done(true);
  audio.onerror = () => done(false);
  audio.src = `/voice/${clip}.mp3`;
  audio.play().catch(() => done(false));
}

export function hush() {
  turn++;
  player?.pause();
}
