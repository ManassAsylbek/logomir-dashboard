import type { Game, GameUser } from "@/shared/api/games/types";
import type { Tone } from "@/shared/ui/kit";

/** Who has the game; null — the server didn't say. */
export const getGivenUsers = (game?: Game | null): GameUser[] | null =>
  Array.isArray(game?.allowed_users_info) ? game.allowed_users_info : null;

const STATUS: Record<string, { tone: Tone; label: string }> = {
  completed: { tone: "brand", label: "games.homework.done" },
  in_progress: { tone: "amber", label: "games.homework.started" },
  not_started: { tone: "gray", label: "games.homework.notStarted" },
};

/** Tone and text key of the student's progress; null — it isn't known. */
export const getProgress = (user: GameUser) =>
  STATUS[user.status ?? ""] ?? null;

/** How many have finished; null — the server doesn't send progress. */
export const countDone = (users: GameUser[]) =>
  users.length > 0 && users.every(getProgress)
    ? users.filter((u) => u.status === "completed").length
    : null;
