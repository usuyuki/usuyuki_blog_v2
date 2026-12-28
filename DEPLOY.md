# 本番への自動デプロイ

`main` にマージすると `.github/workflows/build.yml` が astro のイメージをビルドし、続けて本番サーバー（LAN 内のみ）にデプロイする。umi.mikan と同じサーバー・同じ構成。

```
GitHub Actions ─(Tailscale / OIDC)→ サブネットルーター ─(LAN)→ 本番サーバーで infra/prod/deploy.sh
```

| 項目 | 内容 |
|---|---|
| Tailscale の認証 | OIDC（Workload identity federation）。長期間有効なキーを GitHub に置かない |
| 届く範囲 | Tailscale のアクセス制御により、`tag:ci-web` は本番サーバーの 22 番ポートだけ |
| SSH 鍵の権限 | `authorized_keys` の `restrict,command=` により `infra/prod/deploy.sh` の実行だけ |
| デプロイの処理 | `git pull` → `docker compose pull` → `docker compose up -d --remove-orphans` |

ghost・mysql・cloudflared も、タグの範囲内の最新版に更新される。

## 初回設定

Tailscale のアクセス制御（`tag:ci-web`）は umi.mikan と共用する。設定内容は [umi.mikan の DEPLOY.md](https://github.com/project-mikan/umi.mikan/blob/main/DEPLOY.md) を参照。

1. Tailscale の [Trust credentials](https://console.tailscale.com/admin/settings/trust-credentials) で OpenID Connect の認証情報を作る

   | 項目 | 値 |
   |---|---|
   | Issuer | GitHub |
   | Subject | `repo:usuyuki/usuyuki_blog_v2:environment:production` |
   | Scope | Keys → Auth Keys の Write |
   | Tags | `tag:ci-web` |

2. GitHub に `production` environment を作り、`main` からしか使えないようにして secrets を登録する

   | secret | 値 |
   |---|---|
   | `TS_OAUTH_CLIENT_ID` / `TS_AUDIENCE` | 1 で表示された Client ID / Audience |
   | `DEPLOY_SSH_KEY` | このリポジトリ専用に作った SSH 秘密鍵 |
   | `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan -t ed25519 <本番サーバー>` の出力 |

3. 本番サーバーの `authorized_keys` に公開鍵を1行で足す

   ```
   restrict,command="<リポジトリのパス>/infra/prod/deploy.sh" ssh-ed25519 AAAA... usuyuki-blog-deploy
   ```

4. 本番サーバーの環境変数はリポジトリ直下の `.env` に置く。SSH 経由では対話シェルの設定が読み込まれないため、未設定の変数があると `deploy.sh` はコンテナに触れずに失敗する

## 失敗したとき

Actions の画面で失敗したジョブを再実行するか、本番サーバーで `infra/prod/deploy.sh` を直接実行する。
