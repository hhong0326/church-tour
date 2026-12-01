// 예임 GO · 조작: 방향 패드, A, 키보드
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

/* ---------- 조작: 방향 패드, A, 키보드 ---------- */
function press(d) {
  if (!$("menu").hidden) return menuMove(d);
  if (B && B.mini && !$("battle").hidden) { if ($("dialog").hidden && B.mini.dir) B.mini.dir(d, B); return; }   // 미니게임 안에서는 방향 버튼을 그 놀이에 넘긴다
  if (held.indexOf(d) < 0) held.push(d);
  if (!P.moving && !busy()) tryMove(d);   // 짧게 톡 눌러도 한 칸은 움직이게, 바로 출발
}
function release(d) { held = held.filter(function (x) { return x !== d; }); }
Array.prototype.forEach.call(document.querySelectorAll("#dpad button"), function (b) {
  var d = b.dataset.d;
  b.addEventListener("pointerdown", function (e) { e.preventDefault(); b.classList.add("down"); audio(); press(d); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove("down"); release(d); }); });
});
var A = $("abtn");
A.addEventListener("pointerdown", function (e) { e.preventDefault(); A.classList.add("down"); audio(); interact(); });
["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { A.addEventListener(ev, function () { A.classList.remove("down"); }); });
var KEY = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
window.addEventListener("keydown", function (e) {
  if (!$("title").hidden || !$("overlay").hidden) return;
  if (!$("chat").hidden) { if (e.key === "Escape") chatClose(); return; }   // 채팅 입력 중에는 글자를 그대로 둔다
  if (!$("inviteV").hidden) { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); $("ivClose").click(); } return; }
  var d = KEY[e.key];
  if (d) { e.preventDefault(); if (!e.repeat) press(d); return; }
  if (e.key === " " || e.key === "Enter" || e.key === "z" || e.key === "Z") { e.preventDefault(); if (!e.repeat) interact(); }
  if (e.key === "Escape") { if (!$("menu").hidden) { if (!menuItems.noEsc) { menuSel = menuItems.length - 1; menuPick(); } } else $("bag").hidden = true; }
});
window.addEventListener("keyup", function (e) { var d = KEY[e.key]; if (d) release(d); });
window.addEventListener("blur", function () { held = []; });
