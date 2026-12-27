#!/usr/bin/env bash
# 本番サーバーでのデプロイ処理。GitHub ActionsからSSHの強制コマンドとして呼ばれる（設定は DEPLOY.md）
set -euo pipefail

cd "$(dirname "$0")/../.."

git pull --ff-only

# SSH経由では対話シェルの環境変数が読まれず、TUNNEL_TOKENなどが空のままコンテナが作り直されるのを防ぐ
config_output=$(docker compose -f compose-prod.yml config --quiet 2>&1) || { echo "$config_output" >&2; exit 1; }
if grep -q "variable is not set" <<<"$config_output"; then
  echo "$config_output" >&2
  echo "compose-prod.yml で使う環境変数が未設定です。.env に設定してください" >&2
  exit 1
fi

docker compose -f compose-prod.yml pull
docker compose -f compose-prod.yml up -d --remove-orphans
