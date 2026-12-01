// 예임 GO · 미니게임: 트리 꼭대기에 걸린 별조각을 종이비행기로 맞혀 떨어뜨리기 (2장)
// 1장에서 하준이에게 받은 종이비행기가 있어야 열린다 (장의 finds 에 need: "plane", game: "planeshot")
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

MINI.planeshot = {
  title: "트리 꼭대기 맞히기", tag: "종이비행기",
  start: function (B) { this.aim(B); },
  aim: function (B) { B.mode = "aim"; B.aimT = performance.now(); B.info = "막대가 초록색에 올 때 A 를 눌러 날려요!"; bHud(); },
  a: function (B) {
    if (B.mode !== "aim") return;
    var s = needle();
    B.hit = s >= 0.72 && s <= 0.88; B.low = s < 0.72;
    B.mode = "fly"; B.flyT = performance.now(); B.info = ""; bHud(); whoosh();
  },
  tap: function (x, y, B) { this.a(B); },
  // 날아간 뒤: 맞으면 조각이 떨어지고, 아니면 다시
  landed: function (B) {
    var self = this;
    if (B.hit) {
      B.mode = "fall"; B.fallT = performance.now(); ding();
      return setTimeout(function () { talk("", ["딱! 별조각이 툭 떨어졌어요!"], function () { endMini(true); }); }, reduce ? 0 : 800);
    }
    B.mode = "miss";
    miniAgain(B.low ? ["앗, 나뭇가지에 맞고 떨어졌어요.", "조금 더 세게! 막대가 초록색 한가운데 올 때 눌러 보세요."]
                    : ["앗, 너무 높이 날아갔어요!", "막대가 초록색 한가운데 올 때 눌러 보세요."], function () { self.aim(B); });
  },
  draw: function (g, now, B) {
    bRoom(g);
    g.drawImage(personImg(st.look, "right", 0), 0, 0, 16, 16, 6, 18, 32, 32);
    var tree = thingImg("tree");
    g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(86, 66, 36, 3);
    g.drawImage(tree, 0, 0, 16, 32, 88, 4, 32, 64);
    // 별조각: 트리 꼭대기에 걸려 있다가 맞으면 떨어진다
    var px = 110, py = 20;
    if (B.mode === "fall") py = 20 + Math.min(1, (now - B.fallT) / 600) * 40;
    g.drawImage(itemImg("star"), 0, 0, 16, 16, px - 5, py - 5, 10, 10);
    if (B.mode !== "fall" && !reduce && (now / 300 | 0) % 2) { g.fillStyle = "#fffbe6"; g.fillRect(px + 5, py - 8, 1, 5); g.fillRect(px + 3, py - 6, 5, 1); }
    if (B.mode === "aim") {
      bRows(PLANE, 36, 30);
      var s = needle();
      g.fillStyle = "#2a2420"; g.fillRect(13, 6, 66, 8);
      g.fillStyle = "#fbf7ee"; g.fillRect(14, 7, 64, 6);
      g.fillStyle = "#f0c040"; g.fillRect(14 + 64 * 0.6, 7, 64 * 0.4, 6);
      g.fillStyle = "#4caf50"; g.fillRect(14 + 64 * 0.72, 7, 64 * 0.16, 6);
      g.fillStyle = "#2a2420"; g.fillRect(Math.round(13 + 64 * s), 4, 2, 12);
    }
    if (B.mode === "fly" || B.mode === "fall" || B.mode === "miss") {
      var t = Math.min(1, (now - B.flyT) / 900);
      var tx = B.hit ? 104 : B.low ? 94 : 136, ty = B.hit ? 16 : B.low ? 38 : -8;
      var x = 36 + (tx - 36) * t, y = 30 + (ty - 30) * t - 12 * Math.sin(Math.PI * t);
      if (B.mode !== "fly") { x = tx; y = B.hit || !B.low ? ty : 58; }
      if (B.mode === "fall" && B.hit) y = 16 + Math.min(1, (now - B.fallT) / 700) * 42;
      bRows(PLANE, Math.round(x), Math.round(y));
      if (B.mode === "fly" && t >= 1) this.landed(B);
    }
  }
};
