# usuyuki_blog_v2

うすゆきブログ v2

[![PR自動ラベル付与](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/label.yml/badge.svg)](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/label.yml)

[![静的解析 (astro-check)](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/staticAnalysis.yml/badge.svg)](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/staticAnalysis.yml)

[![凛としたLint](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/lint.yml/badge.svg)](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/lint.yml)

[![自動デプロイ](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/build.yml/badge.svg)](https://github.com/usuyuki/usuyuki_blog_v2/actions/workflows/build.yml)

# バックエンド

Ghost CMS 6（ヘッドレス）

# フロントエンド

Astro 7 + Tailwind CSS 4 + Svelte 5

## デザイン

エディトリアル(新聞・雑誌)調のデザイン。`wire/` のワイヤーフレーム3枚(トップ・記事一覧・記事詳細)が原典。

- デザイントークン: `--color-ink: #141414` / `--color-paper: #fff` / `--color-gray: #f4f3f0` / `--color-orange: #ff5c00`(`frontend/src/styles/tailwind.css` の `@theme` で定義)
- 2px罫線(`--bw`)・角丸なし・巨大英字タイポ(Webフォントなし、システムサンセリフ)
- 記事一覧は `/archive?year=2024&sort=oldest&page=2` 形式のSSRクエリパラメータ(年別・月別アーカイブURLは301でリダイレクト)
- 記事本文のコードブロックはSSR時に[Shiki](https://shiki.style/)でシンタックスハイライト、`mermaid`言語指定のコードブロックはクライアントサイドで[mermaid.js](https://mermaid.js.org/)により図として描画([ADR-00002](./adr/00002-mermaid-and-syntax-highlight.md)参照)
- `chart`言語指定のコードブロックにJSON(`type`・`labels`・`series`など)を書くと、SSR時にブログのデザインに合わせたSVGの棒グラフ・折れ線グラフ・円グラフとして描画(書式は`CLAUDE.md`の`renderChart.ts`の項を参照)
- `/dev/chart-preview`でchartのJSONを公開前に描画して確認できる(開発環境では認証なし、本番では環境変数`DEV_PAGES_BASIC_AUTH_USER`/`DEV_PAGES_BASIC_AUTH_PASSWORD`のBasic認証。未設定なら404)

## 起動順序

astro が Ghost より先に起動すると記事を取得できないまま立ち上がるため、次の2段構えで防いでいます。

| 層 | 仕組み |
|---|---|
| Docker | `ghost` の `healthcheck` が Admin API の `/ghost/api/admin/site/`（認証なしで応答する）を `node` の `fetch` でリダイレクトを追わずに確認し、`astro` は `condition: service_healthy` で待機します |
| アプリ | Ghost の取得に失敗した回の記事一覧はキャッシュせず、次のリクエストで取得し直します |

## 記事ソース

Ghost 記事に加えて、外部サービスの記事をまとめて表示できます。

| サービス | 取得方式 | 設定キー |
|---------|---------|---------|
| Qiita | API v2（全記事・ページネーション対応） | `qiitaUserId` |
| Zenn | RSS | `rssUrl` |
| note | RSS | `rssUrl` |

`EXTERNAL_BLOGS` 環境変数で設定します：

```json
[
  {"name": "Qiita", "qiitaUserId": "username", "color": "#55c500"},
  {"name": "Zenn",  "rssUrl": "https://zenn.dev/username/feed", "color": "#3ea8ff"}
]
```

## テスト

| 種別 | ツール | 実行方法 |
|------|--------|---------|
| ユニットテスト | Vitest | `docker compose exec astro pnpm test:run` |
| E2Eテスト | Playwright (chromium / firefox / webkit) | `docker compose exec -u root astro pnpm test:e2e` |

E2Eテストは `frontend/e2e/mock-ghost/` のモックGhost APIを使うため、実際のGhostバックエンドなしで動作します。CIでは `.github/workflows/e2e.yml` がPRごとに3ブラウザで表示崩れを検査します。

## コンポーネント

```mermaid
flowchart LR
  Start([Start])-->if1{外部からのデータ取得or状態を持つ?}
  if1-->|True|organism[organism]
  if1-->|False|if2{他コンポーネントへの依存がある?}
  if2-->|True|molecule[molecule]
  if2-->|False|atom[atom]
```

# デプロイ

```mermaid
graph LR
  A[main ブランチマージ] --> B[ghcr.io にコンテナをアップロード]
  B --> C[Tailscale経由のSSHで本番サーバーのコンテナを更新]
```
