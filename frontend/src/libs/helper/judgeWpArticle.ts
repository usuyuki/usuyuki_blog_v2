// WordPressからGhostへ移した日(日本時間2023-03-11)。これより前に公開した記事はすべてWordPressで書いたもの
const GHOST_MIGRATION_DATE = new Date("2023-03-11T00:00:00+09:00");

/**
 * 公開日からWordPressの記事かどうかを判定する。
 * 公開日が無い(下書きなど)場合はfalse
 */
export const judgeWpArticleByPublishedAt = (
  publishedAt: string | null | undefined,
): boolean => {
  if (!publishedAt) return false;
  return new Date(publishedAt) < GHOST_MIGRATION_DATE;
};
