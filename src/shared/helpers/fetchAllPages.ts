interface Page<T> {
  next: string | null;
  results: T[];
}

/** Every row of a paginated list; `maxPages` is a stop for a broken `next`. */
export const fetchAllPages = async <T>(
  getPage: (page: number) => Promise<Page<T>>,
  maxPages = 20,
): Promise<T[]> => {
  const rows: T[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const { results, next } = await getPage(page);

    rows.push(...results);
    if (!next) break;
  }

  return rows;
};
