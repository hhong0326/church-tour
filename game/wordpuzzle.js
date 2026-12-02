// 예임 GO · 미니게임: 새해 표어 낱말 맞추기 (3장 송구영신예배, 자정 뒤)
// 말씀 카드 뒷면에 하나씩 적힌 낱말을 차례대로 골라 표어 카드의 빈칸에 놓는다. 틀리면 덜컹, 다시 고른다 (지는 일 없음).
// 낱말은 글자가 흐려지지 않게 고르기 창(버튼)과 아래 안내 줄로 보이고, 그림에는 빈칸이 하나씩 금색으로 채워진다.
// 장의 gameOpt: words (표어 낱말 차례대로), title (위쪽 이름), done (다 맞춘 뒤 대사)
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

MINI.wordpuzzle = {
  title: "새해 표어 맞추기", tag: "자정",
  start: function (B) {
    if (B.opt.title) $("bName").textContent = B.opt.title;
    B.words = (B.opt.words || []).slice(); B.k = 0; B.mode = "pick"; B.placeT = [];
    this.ask(B);
  },
  line: function (B) {
    return B.words.map(function (w, i) { return i < B.k ? w : "□"; }).join(" ");
  },
  ask: function (B) {
    var self = this, left = B.words.slice(B.k);
    for (var i = left.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = left[i]; left[i] = left[j]; left[j] = t; }
    B.info = this.line(B); bHud();
    var items = left.map(function (w) { return { label: w, pick: function () { self.pick(B, w); } }; });
    items.noEsc = true;
    openMenu(B.k ? "다음 낱말은?" : "첫 낱말은?", items);
  },
  pick: function (B, w) {
    var self = this;
    if (w !== B.words[B.k]) {
      bumpSound(); B.oops = performance.now();
      return talk("", ["덜컹! 그 낱말은 여기가 아니에요.", "앞에서부터 소리 내어 읽어 보고 다시 골라 봐요."], function () { self.ask(B); });
    }
    B.placeT[B.k] = performance.now(); B.k++; ding();
    if (B.k < B.words.length) return this.ask(B);
    B.mode = "done"; B.info = this.line(B); bHud(); fanfare();
    setTimeout(function () {
      talk("", ["'" + B.words.join(" ") + "'"].concat(B.opt.done || []), function () { endMini(true); });
    }, reduce ? 0 : 600);
  },
  // 표어 카드: 금색 테두리 안에 빈칸. 맞춘 칸은 금색으로 채워지며 반짝
  draw: function (g, now, B) {
    bRoom(g);
    g.fillStyle = "#c9b48e"; g.fillRect(61, 4, 6, 14); g.fillRect(55, 8, 18, 4);   // 십자가
    var n = Math.max(1, B.words.length), w = Math.floor(100 / n), x0 = Math.round(64 - (w * n) / 2);
    g.fillStyle = "#2a2420"; g.fillRect(x0 - 5, 25, w * n + 10, 22);
    g.fillStyle = "#e0ad4e"; g.fillRect(x0 - 4, 26, w * n + 8, 20);
    g.fillStyle = "#f4d58a"; g.fillRect(x0 - 2, 28, w * n + 4, 16);
    for (var i = 0; i < n; i++) {
      var x = x0 + i * w + 1, on = i < B.k, shake = !on && i === B.k && B.oops && now - B.oops < 300 && !reduce ? ((now / 40 | 0) % 2 ? 1 : -1) : 0;
      g.fillStyle = "#2a2420"; g.fillRect(x + shake, 31, w - 2, 10);
      g.fillStyle = on ? "#f6cf4a" : "#fbf7ee"; g.fillRect(x + 1 + shake, 32, w - 4, 8);
      if (on) { g.fillStyle = "#b8862f"; g.fillRect(x + 3, 35, w - 8, 1); g.fillRect(x + 3, 37, Math.max(1, w - 12), 1); }
      var pt = B.placeT[i];
      if (pt && now - pt < 400 && !reduce) { g.fillStyle = "#fffbe6"; g.fillRect(x + w / 2 - 1, 27, 1, 3); g.fillRect(x + w / 2 - 2, 28, 3, 1); }
    }
    // 다 맞추면 카드 둘레가 반짝
    if (B.mode === "done" && !reduce && (now / 220 | 0) % 2) {
      g.fillStyle = "#fffbe6"; [[x0 - 8, 22], [x0 + w * n + 6, 22], [x0 - 8, 48], [x0 + w * n + 6, 48]].forEach(function (p) { g.fillRect(p[0], p[1] - 2, 1, 5); g.fillRect(p[0] - 2, p[1], 5, 1); });
    }
    // 아래: 사람들이 바라본다
    ["#9aa3ad", "#c98d6a", "#1f2a44", "#7fb3d5", "#2e7d4f"].forEach(function (c, i) { g.fillStyle = "#2a2420"; g.fillRect(16 + i * 22, 56, 10, 14); g.fillStyle = c; g.fillRect(17 + i * 22, 62, 8, 8); g.fillStyle = "#3b2a20"; g.fillRect(17 + i * 22, 57, 8, 4); });
  }
};
