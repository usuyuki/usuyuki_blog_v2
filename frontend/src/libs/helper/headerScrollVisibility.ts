// ページ上端からこの距離以内ではヘッダーを常に表示する(ヘッダーの高さ --heder-height と同じ)
const ALWAYS_SHOW_WITHIN_TOP = 60;
// 隠れたヘッダーを出すのに必要な上方向のスクロール量。少しの上下動で出入りしないようにする
const REVEAL_DISTANCE = 40;

export type HeaderScrollState = {
  hidden: boolean;
  // 表示中は直前のスクロール位置、非表示中は隠れてから一番下までスクロールした位置
  anchorY: number;
};

export type HeaderScrollInput = {
  scrollY: number;
  // スクロールできる最大位置。iOSのバウンスでこれを超えた分を戻した量に数えないために使う
  maxScrollY: number;
  menuOpen: boolean;
};

/**
 * スクロール位置からヘッダーを隠すかを決める。下へスクロールしたら隠し、
 * 隠れてから REVEAL_DISTANCE 以上戻したら出す。ページ上端付近とメニューを開いている間は常に出す
 */
export function nextHeaderScrollState(
  prev: HeaderScrollState,
  { scrollY, maxScrollY, menuOpen }: HeaderScrollInput,
): HeaderScrollState {
  const y = Math.min(Math.max(scrollY, 0), Math.max(maxScrollY, 0));

  if (menuOpen || y <= ALWAYS_SHOW_WITHIN_TOP) {
    return { hidden: false, anchorY: y };
  }
  if (!prev.hidden) {
    return { hidden: y > prev.anchorY, anchorY: y };
  }
  const lowestY = Math.max(prev.anchorY, y);
  if (lowestY - y >= REVEAL_DISTANCE) {
    return { hidden: false, anchorY: y };
  }
  return { hidden: true, anchorY: lowestY };
}
