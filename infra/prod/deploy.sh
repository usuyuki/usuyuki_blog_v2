#!/usr/bin/env bash
# 本番サーバーでのデプロイ処理。GitHub ActionsからSSHの強制コマンドとして呼ばれる（設定は DEPLOY.md）
set -euo pipefail

cd "$(dirname "$0")/../.."

git pull --ff-only

# SSH経由では対話シェルの環境変数が読まれず、TUNNEL_TOKENなどが空のままコンテナが作り直されるのを防ぐ
# 値の一部が公開ログに出うるため、composeの出力そのものは表示しない
if ! config_output=$(docker compose -f compose-prod.yml config --quiet 2>&1) || grep -q "variable is not set" <<<"$config_output"; then
  echo "compose-prod.yml の内容に誤りがあるか、使う環境変数が .env にありません。サーバーで docker compose -f compose-prod.yml config --quiet を実行して確認してください" >&2
  exit 1
fi

docker compose -f compose-prod.yml pull
docker compose -f compose-prod.yml up -d --remove-orphans
