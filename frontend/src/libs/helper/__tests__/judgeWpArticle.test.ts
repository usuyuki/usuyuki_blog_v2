import { describe, expect, it } from "vitest";
import { judgeWpArticleByPublishedAt } from "../judgeWpArticle";

describe("judgeWpArticleByPublishedAt", () => {
  it.each([
    // WordPressで最後に公開した記事の日付
    { publishedAt: "2023-03-02T20:44:01.000Z", expected: true },
    // Ghostへ移した日(日本時間2023-03-11)の直前
    { publishedAt: "2023-03-10T23:59:59+09:00", expected: true },
    // Ghostへ移した日の0時(日本時間)からはGhostで書いた記事
    { publishedAt: "2023-03-11T00:00:00+09:00", expected: false },
    { publishedAt: "2026-11-29T12:00:00.000Z", expected: false },
    // 下書きは公開日が無く、判定できないのでWordPress記事として扱わない
    { publishedAt: null, expected: false },
    { publishedAt: undefined, expected: false },
  ])(
    "公開日が $publishedAt ならWordPress記事の判定は $expected",
    ({ publishedAt, expected }) => {
      expect(judgeWpArticleByPublishedAt(publishedAt)).toBe(expected);
    },
  );
});
