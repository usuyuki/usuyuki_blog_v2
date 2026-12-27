```
dc exec astro pnpm install
dc exec astro pnpm dev
```

本番用のビルドを試す

```
dc down
dc -f compose-prod.yml up -d --build
```


## 本番変更

`main`へのマージで自動デプロイされる。詳細は[DEPLOY.md](DEPLOY.md)
