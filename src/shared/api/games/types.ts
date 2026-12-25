export enum GameType {
  Quiz = "Quiz",
  AudioSentenceOrdering = "Audio_sentence_ordering",
}

export const GAME_TYPE_LABELS: Record<GameType, string> = {
  [GameType.Quiz]: "Викторина",
  [GameType.AudioSentenceOrdering]: "Аудио: составь предложение",
};

export interface Answer {
  id?: string;
  name: string;
  is_correct: boolean;
}

export interface Word {
  id?: string;
  text: string;
  position: number;
}

export interface Sentence {
  id?: string;
  text: string;
  audio?: string;
  words: Word[];
}

export interface Question {
  id?: string;
  name: string;
  image?: string | null;
  answers?: Answer[];
  sentence?: Sentence;
}

/** A student the game is given to. */
export interface GameUser {
  id: number;
  full_name: string | null;
  username: string;
  /** How the student is doing with it; older answers don't have these. */
  status?: "not_started" | "in_progress" | "completed" | string;
  answered?: number;
  correct?: number;
  finished_at?: string | null;
}

export interface Game {
  id: string;
  name: string;
  game_type: GameType;
  theme: string;
  creator: number;
  questions: Question[];
  /** The schema calls it a string, the API sends an array. */
  allowed_users_info: GameUser[];
}

export interface CreateGameRequest {
  name: string;
  game_type: GameType;
  theme: string;
  questions: Question[];
  allowed_users?: number[];
}

/** Only the sent fields change. */
export interface UpdateGameRequest {
  name?: string;
  game_type?: GameType;
  theme?: string;
  questions?: Question[];
  /** Replaces the whole list: whoever is not in it loses the game. */
  allowed_users?: number[];
}

export interface GamesListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Game[];
}
