// 예임 GO · 미니게임 틀을 빌린 짧은 장면 (2장 엔딩 "마지막 리허설")
// 무대 위에 사람들이 차례로 나와 대사를 하고, A 로 넘긴다. 내용은 장의 gameOpt 에 적는다:
//   cast: { 아이디: { name, look, x } }   무대 위 자리 x (0~128)
//   steps: [{ in: 아이디(나옴), who: 말하는 사람 이름, say: [대사], fx: 효과 }]
//   fx: "dark"(불 끄고 별만), "plane"(종이비행기가 별을 맞혀 기울어짐), "fix"(별을 바로 세우고 더 밝게),
//       "ball"(탁구공 통통), "bow"(모두 나란히, 반짝임)
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

MINI.scene = {
  title: "마지막 리허설", tag: "성탄 발표회",
  start: function (B) {
    B.on = {}; B.k = -1; B.fx = {}; B.mode = "scene"; B.info = "";
    if (B.opt.title) $("bName").textContent = B.opt.title;
    bHud(); this.next(B);
  },
  next: function (B) {
    var self = this, steps = B.opt.steps || [];
    B.k++;
    if (B.k >= steps.length) return endMini(true);
    var s = steps[B.k], now = performance.now();
    if (s.in) B.on[s.in] = now;
    if (s.fx) { B.fx[s.fx] = now; this.sound(s.fx); }
    var wait = s.fx === "plane" ? 900 : s.in ? 400 : 0;
    setTimeout(function () { if (B && B.mini === self) talk(s.who || "", s.say || [], function () { self.next(B); }); }, reduce ? 0 : wait);
  },
  sound: function (fx) {
    if (fx === "plane") whoosh();
    if (fx === "fix") ding();
    if (fx === "bow") fanfare();
    if (fx === "ball") { var a = audio(); if (a) [0, 0.35, 0.6, 0.78].forEach(function (t) { beep(91, a.currentTime + t, 0.04, "triangle", 0.12); }); }
  },
  draw: function (g, now, B) {
    var fx = B.fx, dark = fx.dark ? Math.min(1, (now - fx.dark) / 600) : 0;
    bRoom(g);
    g.fillStyle = "#8b2a2a"; g.fillRect(0, 3, 10, 43); g.fillRect(118, 3, 10, 43);   // 무대 커튼
    g.fillStyle = "#e6bcac"; g.fillRect(0, 46, 128, 26); g.fillStyle = "#d3a594"; g.fillRect(0, 46, 128, 1);
    if (dark) { g.fillStyle = "rgba(20,16,30," + (0.62 * dark) + ")"; g.fillRect(0, 0, 128, 72); }
    // 별: 비행기에 맞으면 기울고, 새 친구가 바로 세우면 더 밝게
    var tilt = 0, hit = fx.plane ? now - fx.plane - 600 : -1;
    if (hit >= 0 && !fx.fix) tilt = reduce ? 0.5 : 0.5 + Math.sin(hit / 120) * Math.max(0, 0.25 - hit / 4000);
    var bright = fx.fix ? 1 : 0;
    var star = thingImg("bigstar");
    if (dark || bright) {
      g.fillStyle = "rgba(255,230,140," + (0.18 + bright * 0.2) + ")";
      g.beginPath(); g.moveTo(58, 18); g.lineTo(70, 18); g.lineTo(96, 66); g.lineTo(32, 66); g.closePath(); g.fill();
    }
    g.save(); g.translate(64, 14); g.rotate(tilt); g.drawImage(star, -10, -10, 20, 20); g.restore();
    if (bright && !reduce && (now / 260 | 0) % 2) { g.fillStyle = "#fffbe6"; [[50, 8], [78, 10], [64, 2]].forEach(function (p) { g.fillRect(p[0], p[1] - 2, 1, 5); g.fillRect(p[0] - 2, p[1], 5, 1); }); }
    // 사람들
    var cast = B.opt.cast || {}, ids = Object.keys(cast).filter(function (id) { return B.on[id]; });
    ids.forEach(function (id, i) {
      var c = cast[id], t = Math.min(1, (now - B.on[id]) / 400), x = reduce ? c.x : c.x + (1 - t) * (c.x < 64 ? -30 : 30);
      var hop = fx.bow && !reduce ? Math.abs(Math.sin((now - fx.bow) / 220 + i)) * 2 : 0;
      g.drawImage(personImg(c.look, "down", 0), 0, 0, 16, 16, Math.round(x) - 12, 34 - hop, 24, 24);
    });
    // 종이비행기: 하준이 쪽에서 별까지
    if (fx.plane && cast.hajun) {
      var p = (now - fx.plane) / 600;
      if (p < 1) bRows(PLANE, Math.round(cast.hajun.x + (64 - cast.hajun.x) * p), Math.round(36 - 22 * p - Math.sin(p * Math.PI) * 8));
    }
    // 탁구공
    if (fx.ball && cast.myeonggi) {
      var bt = (now - fx.ball) / 1000;
      if (bt < 1.2) { var by = 56 - Math.abs(Math.sin(bt * 9)) * 12 * Math.max(0, 1 - bt); g.fillStyle = "#fbf7ee"; g.fillRect(cast.myeonggi.x + 12, Math.round(by), 3, 3); g.fillStyle = "#e08a2a"; g.fillRect(cast.myeonggi.x + 12, Math.round(by) + 2, 3, 1); }
    }
  }
};
