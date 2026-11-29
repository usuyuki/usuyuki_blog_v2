/**
 * WordPressの記事かそうでないかを判定する
 * id="toc_container"が入っていると確実にWordPress
 * 正規表現でid="toc_container"がないかどうか抽出する
 * WordPress移行記事だと確実にid="toc_container"が入っているし、かなり最初に出てくるので一番これがまともな判定
 */
export const judgeWpArticle = (htmlString: string): boolean => {
  return (
    htmlString.match(/<[^>]*id\s*=\s*(["']?)toc_container\1[^>]*>/g) !== null
  );
};

// WordPressからGhostへ移した日(日本時間2023-03-11)。これより前に公開した記事はすべてWordPressで書いたもの
const GHOST_MIGRATION_DATE = new Date("2023-03-11T00:00:00+09:00");

/**
 * 公開日からWordPressの記事かどうかを判定する。
 * 本文の目次(toc_container)は消されることがあるため、目次の有無に左右されない判定が必要な処理(見出しへのid付与など)ではこちらを使う。
 * 公開日が無い(下書きなど)場合はfalse
 */
export const judgeWpArticleByPublishedAt = (
  publishedAt: string | null | undefined,
): boolean => {
  if (!publishedAt) return false;
  return new Date(publishedAt) < GHOST_MIGRATION_DATE;
};
