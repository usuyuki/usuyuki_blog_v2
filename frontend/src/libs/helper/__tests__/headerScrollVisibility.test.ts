import { describe, expect, it } from "vitest";
import {
  type HeaderScrollInput,
  type HeaderScrollState,
  nextHeaderScrollState,
} from "../headerScrollVisibility";

describe("nextHeaderScrollState", () => {
  const cases: {
    name: string;
    prev: HeaderScrollState;
    input: HeaderScrollInput;
    want: HeaderScrollState;
  }[] = [
    {
      name: "表示中に下へスクロールすると隠す",
      prev: { hidden: false, anchorY: 300 },
      input: {
        scrollY: 310,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: true, anchorY: 310 },
    },
    {
      name: "表示中に上へスクロールすると表示のまま基準位置を追従する",
      prev: { hidden: false, anchorY: 300 },
      input: {
        scrollY: 280,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: false, anchorY: 280 },
    },
    {
      name: "隠れている間に下へスクロールすると基準位置を一番下まで更新する",
      prev: { hidden: true, anchorY: 300 },
      input: {
        scrollY: 500,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: true, anchorY: 500 },
    },
    {
      name: "隠れている間に戻した量が40px未満なら隠したままにする",
      prev: { hidden: true, anchorY: 500 },
      input: {
        scrollY: 461,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: true, anchorY: 500 },
    },
    {
      name: "隠れている間に40px以上戻すと表示する",
      prev: { hidden: true, anchorY: 500 },
      input: {
        scrollY: 460,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: false, anchorY: 460 },
    },
    {
      name: "ページ上端付近(ヘッダーの高さ以内)では下へスクロールしても表示する",
      prev: { hidden: false, anchorY: 0 },
      input: {
        scrollY: 60,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: false, anchorY: 60 },
    },
    {
      name: "隠れていてもページ上端付近まで戻れば戻した量に関係なく表示する",
      prev: { hidden: true, anchorY: 80 },
      input: {
        scrollY: 50,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: false, anchorY: 50 },
    },
    {
      name: "ハンバーガーメニューを開いている間は下へスクロールしても隠さない",
      prev: { hidden: false, anchorY: 300 },
      input: {
        scrollY: 400,
        maxScrollY: 5000,
        menuOpen: true,
        wideScreen: false,
      },
      want: { hidden: false, anchorY: 400 },
    },
    {
      name: "PC幅ではヘッダーを隠さないため下へスクロールしても表示する",
      prev: { hidden: false, anchorY: 300 },
      input: {
        scrollY: 400,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: true,
      },
      want: { hidden: false, anchorY: 400 },
    },
    {
      name: "iOSのページ下端のバウンスで最大位置を超えた分は戻した量に数えない",
      prev: { hidden: true, anchorY: 5000 },
      input: {
        scrollY: 5080,
        maxScrollY: 5000,
        menuOpen: false,
        wideScreen: false,
      },
      want: { hidden: true, anchorY: 5000 },
    },
  ];

  it.each(cases)("$name", ({ prev, input, want }) => {
    expect(nextHeaderScrollState(prev, input)).toEqual(want);
  });
});
