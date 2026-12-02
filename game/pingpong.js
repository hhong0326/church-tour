// 예임 GO · 만남 화면의 탁구 (3장 신명기). 만남(encounters)에 pong 이 있으면 "탁구" 를 고를 수 있다
// 공이 내 라켓에 올 때 A. 일정한 박자로 오가므로 "통"(내 쪽 탁자에 튀는 소리) 다음 박에 치면 된다.
// 첫 점은 밝게, 둘째 점부터는 불을 끈 채로: 공이 어둠 속을 지나고 소리와 튀는 빛만 보인다. 3점 먼저.
// 모바일은 소리가 늦게 날 수 있어서 판정 폭을 넉넉히 둔다 (PLAN.md "박자 판정 리듬 게임은 하지 않음" 을 지키는 선)
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

var PONG = { me: 22, him: 106, win: 0.24, rally: 3, to: 3 };   // 라켓 자리 x, 판정 폭(한 박의 몇 배), 몇 번 받아치면 상대가 놓치는지, 몇 점 먼저
function pongStart() {
  var e = B.e, p = e.pong || {};
  B.pg = { me: 0, him: 0, beat: p.beat || 640, wait: true };
  talk(e.name, p.say || ["탁구 한 판 해요!"], function () {
    talk("", ["공이 내 라켓에 올 때 A 를 눌러요.", "'통' 하고 내 쪽 탁자에 튄 다음 박이에요. 3점 먼저 내면 이겨요!"], function () {
      B.mode = "pong"; pongServe();
    });
  });
}
function pongDarkNow() { return B.pg.me + B.pg.him >= 1; }
function pongInfo() { B.info = "나 " + B.pg.me + " : " + B.pg.him + " " + encCall(B.e) + (pongDarkNow() ? " · 소리를 들어요" : ""); bHud(); }
// 상대가 넘긴다. 처음엔 한 박 쉬고
function pongServe() {
  var g = B.pg; g.dir = 1; g.t0 = performance.now() + 700; g.rally = 0; g.bounced = false; g.wait = false; g.swingT = 0; pongInfo();
}
function pongTok(m) { var a = audio(); if (a) beep(m, a.currentTime, 0.05, "triangle", 0.14); }
function pongA() {
  var g = B.pg, now = performance.now();
  if (g.wait || now - g.swingT < 180) return;
  g.swingT = now;
  if (g.dir !== 1) return;
  var el = (now - g.t0) / g.beat;
  if (Math.abs(el - 1) <= PONG.win) {   // 받아침: 박자를 지키려고 다음 출발은 정확한 박에서
    g.rally++; g.dir = -1; g.t0 += g.beat; g.bounced = false; pongTok(83);
    return;
  }
  if (el > 0.35) pongPoint(false, "헛스윙!");   // 너무 일찍 휘두름 (공이 막 넘어올 때는 봐준다)
}
function pongPoint(mine, why) {
  var g = B.pg; g.wait = true; g.lastWhy = why;
  if (mine) { g.me++; ding(); } else { g.him++; bumpSound(); }
  pongInfo();
  setTimeout(function () {
    if (!B || B.mode !== "pong") return;
    var e = B.e, p = e.pong || {};
    if (g.me >= PONG.to) { B.mode = "idle"; return bondUp(["3점 먼저! 탁구에서 이겼어요!"]); }
    if (g.him >= PONG.to) { B.mode = "idle"; return talk(e.name, p.lose || ["제가 이겼어요! 한 판 더 해요."], battleMenu); }
    var ls = (why ? [why] : []).concat([(mine ? "내 점수! " : encCall(e) + " 점수! ") + g.me + " : " + g.him]);
    // 첫 점이 끝나면 불빛 없이 치자고 한다 (둘째 점부터 어둠 랠리)
    var dark = g.me + g.him === 1 ? (p.dark || ["이제부터는 불 끈 채로 쳐요.", "공 소리를 잘 들어 보세요. '통' 다음 박이에요!"]) : [];
    talk("", ls, function () { talk(e.name, dark, pongServe); });
  }, 700);
}
function pongDraw(g, now) {
  var p = B.pg, dark = pongDarkNow();
  bRoom(g);
  // 탁구대와 네트
  g.fillStyle = "#2a2420"; g.fillRect(28, 50, 72, 4); g.fillRect(32, 54, 2, 12); g.fillRect(94, 54, 2, 12);
  g.fillStyle = "#2e6f4f"; g.fillRect(28, 49, 72, 2); g.fillStyle = "#fbf7ee"; g.fillRect(63, 44, 2, 6); g.fillRect(28, 49, 72, 1);
  // 나(왼쪽)와 상대(오른쪽)
  var swing = now - p.swingT < 160;
  g.drawImage(personImg(st.look, "right", 0), 0, 0, 16, 16, 2, 22, 28, 28);
  g.drawImage(personImg(B.e.look, "left", 0), 0, 0, 16, 16, 98, 22, 28, 28);
  g.fillStyle = "#c0392b"; g.fillRect(swing ? 26 : 24, swing ? 30 : 34, 4, 5); g.fillRect(98, 34, 4, 5);
  // 공: 출발 → 반대편 탁자에 한 번 튀고(0.6박) → 라켓(1박)
  var ball = null, el = (now - p.t0) / p.beat;
  if (!p.wait && el >= 0) {
    var from = p.dir === 1 ? PONG.him : PONG.me, to = p.dir === 1 ? PONG.me : PONG.him, k = Math.min(el, 1.3);
    var x = from + (to - from) * k, y = k < 0.6 ? 36 + (48 - 36) * (k / 0.6) - Math.sin(Math.PI * k / 0.6) * 10 : 48 - (k - 0.6) / 0.4 * 12;
    ball = [x, y];
    if (el >= 0.6 && !p.bounced) { p.bounced = true; p.bT = now; p.bX = from + (to - from) * 0.6; pongTok(p.dir === 1 ? 91 : 86); }
    if (p.dir === 1 && el > 1 + PONG.win) pongPoint(false, "놓쳤어요!");
    else if (p.dir === -1 && el >= 1) {
      if (p.rally >= PONG.rally) pongPoint(true, "");   // 상대가 놓침
      else { p.dir = 1; p.t0 += p.beat; p.bounced = false; pongTok(80); }
    }
  } else if (p.wait === false) ball = [PONG.him, 36];
  if (dark) {
    g.fillStyle = "rgba(10,10,20,.84)"; g.fillRect(0, 0, 128, 72);
    // 내 작은 조명: 내 둘레만 동그랗게
    g.fillStyle = "rgba(255,230,140,.14)"; g.beginPath(); g.arc(18, 38, 17, 0, Math.PI * 2); g.fill();
    if (p.bT && now - p.bT < 140) { g.fillStyle = "#fffbe6"; g.fillRect(Math.round(p.bX) - 2, 47, 5, 2); g.fillRect(Math.round(p.bX), 45, 1, 6); }
    if (ball && ball[0] < 34) { g.fillStyle = "#fbf7ee"; g.fillRect(Math.round(ball[0]) - 1, Math.round(ball[1]) - 1, 3, 3); }
    return;
  }
  if (ball) { g.fillStyle = "#fbf7ee"; g.fillRect(Math.round(ball[0]) - 1, Math.round(ball[1]) - 1, 3, 3); g.fillStyle = "#e08a2a"; g.fillRect(Math.round(ball[0]) - 1, Math.round(ball[1]) + 1, 3, 1); }
}
