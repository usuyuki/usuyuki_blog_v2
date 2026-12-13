import {
  type HeaderScrollState,
  nextHeaderScrollState,
} from "~/libs/helper/headerScrollVisibility";

// 下へスクロールしたらヘッダーを隠し、上へ戻したら出す(判定はnextHeaderScrollState)
// View Transitions（ClientRouter）対応: ページ遷移のたびに再初期化する
document.addEventListener("astro:page-load", () => {
  const header = document.querySelector<HTMLElement>(".site-header");
  const nav = document.getElementById("global-nav");
  if (!header || !nav) return;

  const abortController = new AbortController();
  // 次のナビゲーション前にイベントリスナーをクリーンアップ
  document.addEventListener(
    "astro:before-preparation",
    () => abortController.abort(),
    { once: true },
  );

  let state: HeaderScrollState = { hidden: false, anchorY: window.scrollY };
  // スクロールイベントは1フレームに何度も来るため、描画のタイミングで1回だけ判定する
  let frameRequested = false;

  const update = () => {
    frameRequested = false;
    state = nextHeaderScrollState(state, {
      scrollY: window.scrollY,
      maxScrollY: document.documentElement.scrollHeight - window.innerHeight,
      menuOpen: nav.classList.contains("open"),
    });
    header.classList.toggle("header-hidden", state.hidden);
  };

  window.addEventListener(
    "scroll",
    () => {
      if (frameRequested) return;
      frameRequested = true;
      requestAnimationFrame(update);
    },
    { signal: abortController.signal, passive: true },
  );
  update();
});
