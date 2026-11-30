export interface News {
  id: number;
  name: string;
  /** Legacy misspelled field the UI reads; see normalizeNews(). */
  decription: string;
  /** Correct field name (backend accepts and returns both). */
  description?: string | null;
  link?: string;
  image?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateNewsRequest {
  name: string;
  decription: string;
  link?: string;
  image?: File | null;
}

export interface UpdateNewsRequest {
  name?: string;
  decription?: string;
  link?: string;
  image?: File | null;
}

/** Read `description` first, fall back to the legacy `decription`. */
export const normalizeNews = <T extends News>(n: T): T => ({
  ...n,
  decription: n.description ?? n.decription ?? "",
});

export interface NewsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: News[];
}
