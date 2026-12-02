// 예임 GO · 미니게임: 바람에 날리는 카드 잡기 (3장 본당 창가)
// 열린 창문으로 들어온 바람에 카드가 이리저리 날리며 떨어진다. ◀ ▶ (또는 화면 왼쪽·오른쪽을 누름)로 다섯 자리 중 하나로 옮겨 받는다.
// 놓친 카드는 바람에 다시 떠올라 한 번 더 온다 (지는 일은 없다). 장의 gameOpt:
//   cards: 받을 카드 수 (기본 4), last: 마지막 카드 색 (예: 표어 카드는 금색), gets: 이기면 가방에 넣을 아이템 목록, done: 다 받은 뒤 대사
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

MINI.cardcatch = {
  title: "날리는 카드 잡기", tag: "본당 창가",
  LANES: [20, 44, 64, 84, 108],
  start: function (B) {
    B.lane = 2; B.got = 0; B.need = B.opt.cards || 4; B.mode = "play";
    this.info(B); this.spawn(B);
  },
  info: function (B) { B.info = "◀ ▶ 로 움직여 카드를 받아요 (" + B.got + "/" + B.need + ")"; bHud(); },
  // 카드 하나: 창문(왼쪽 위)에서 나와 바람에 좌우로 흔들리다가 어느 한 자리로 떨어진다
  spawn: function (B) {
    var to = Math.floor(Math.random() * 5);
    if (to === B.lane) to = (to + 1 + Math.floor(Math.random() * 4)) % 5;   // 서 있는 자리로 바로 떨어지지 않게
    B.card = { t0: performance.now() + 300, to: to, sway: 14 + Math.random() * 10, ph: Math.random() * 6, dur: 2300 - B.got * 150, last: B.got === B.need - 1 };
  },
  dir: function (d, B) {
    if (B.mode !== "play") return;
    if (d === "left" && B.lane > 0) { B.lane--; blip(); }
    if (d === "right" && B.lane < 4) { B.lane++; blip(); }
  },
  tap: function (x, y, B) { this.dir(x < 64 ? "left" : "right", B); },
  a: function () {},
  pos: function (B, now) {
    var c = B.card, k = Math.max(0, Math.min(1, (now - c.t0) / c.dur)), tx = this.LANES[c.to];
    var x = 6 + (tx - 6) * Math.min(1, k * 1.25) + Math.sin(k * 9 + c.ph) * c.sway * (1 - k), y = 8 + k * 40;
    return { x: x, y: y, k: k };
  },
  land: function (B) {
    var self = this, c = B.card;
    if (c.to === B.lane) {
      B.got++; ding(); this.info(B);
      if (B.got < B.need) return this.spawn(B);
      B.mode = "done"; B.card = null; fanfare();
      return setTimeout(function () {
        var gets = B.opt.gets || [];
        gets.forEach(function (id) { addItem(id); });
        if (gets.length) { var it = ITEMS[gets[0]] || {}; toast(it.total ? it.name + " " + (st.counts[gets[0]] || 0) + "/" + it.total : it.name + " 을(를) 얻었어요!", gets[0]); }
        talk("", B.opt.done || ["카드를 모두 잡았어요!"], function () { endMini(true); });
      }, reduce ? 0 : 500);
    }
    // 놓침: 바람에 다시 떠올라 한 번 더
    bumpSound(); B.miss = performance.now(); B.missX = this.LANES[c.to];
    c.t0 = performance.now() + 500; c.to = Math.floor(Math.random() * 5); c.ph = Math.random() * 6;
  },
  draw: function (g, now, B) {
    bRoom(g);
    // 열린 창문과 바람 줄
    g.fillStyle = "#2a2420"; g.fillRect(2, 4, 22, 20); g.fillStyle = "#1d2a44"; g.fillRect(4, 6, 18, 16);
    g.fillStyle = "#fbf7ee"; [[8, 9], [16, 12], [11, 17]].forEach(function (s) { g.fillRect(s[0], s[1], 1, 1); });
    g.fillStyle = "#cfc4ae"; g.fillRect(24, 4, 3, 20);
    if (!reduce) { g.fillStyle = "rgba(160,190,210,.5)"; for (var i = 0; i < 3; i++) { var wx = ((now / 8 + i * 43) % 120) + 26; g.fillRect(Math.round(wx), 10 + i * 9, 10, 1); } }
    // 나: 다섯 자리 중 하나, 두 손을 들고
    var lx = this.LANES[B.lane];
    g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(lx - 8, 68, 16, 2);
    g.drawImage(personImg(st.look, "up", 0), 0, 0, 16, 16, lx - 10, 46, 20, 20);
    g.fillStyle = "#2a2420"; g.fillRect(lx - 8, 46, 2, 3); g.fillRect(lx + 6, 46, 2, 3);
    // 받은 카드 수
    for (var j = 0; j < B.need; j++) { g.fillStyle = "#2a2420"; g.fillRect(126 - (B.need - j) * 7, 3, 6, 5); g.fillStyle = j < B.got ? (j === B.need - 1 && B.opt.last ? B.opt.last : "#fbf7ee") : "#b8ad97"; g.fillRect(127 - (B.need - j) * 7, 4, 4, 3); }
    if (B.miss && now - B.miss < 500) { g.fillStyle = "#e53935"; g.fillRect(B.missX - 3, 62, 7, 1); }
    var c = B.card; if (!c || B.mode !== "play") return;
    var p = this.pos(B, now);
    if (now < c.t0) return;
    // 카드: 펄럭이며 앞뒤로 뒤집힌다
    var flip = reduce ? 1 : Math.abs(Math.sin(now / 140 + c.ph)), w = Math.max(1, Math.round(10 * flip));
    g.fillStyle = "#2a2420"; g.fillRect(Math.round(p.x - w / 2) - 1, Math.round(p.y) - 1, w + 2, 9);
    g.fillStyle = c.last && B.opt.last ? B.opt.last : "#fbf7ee"; g.fillRect(Math.round(p.x - w / 2), Math.round(p.y), w, 7);
    // 떨어질 자리 표시 (옅게). 마지막 금색 카드는 그림자 없이 눈으로 따라가야 한다
    if (!c.last) { g.fillStyle = "rgba(42,36,32,.15)"; g.fillRect(this.LANES[c.to] - 5, 66, 10, 2); }
    if (p.k >= 1) this.land(B);
  }
};
