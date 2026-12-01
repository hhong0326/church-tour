// 예임 GO · 시작: 첫 화면, 내 모습 고르기, 이어서 하기
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

/* ---------- 시작 ---------- */
// series(전체 이름)가 있으면 크게 쓰고, 이번 장 이름은 그 아래 작게
var chapName = [G.chapter, G.title].filter(Boolean).join(" ");
document.title = G.series ? G.series + (G.title ? " · " + G.title : "") : (G.title || "교회 탐험") + (T.church && T.church.name ? " · " + T.church.name : "");
$("tTitle").textContent = G.series || G.title || "교회 탐험"; $("tSub").textContent = G.subtitle || "";
if (G.series) $("tTitle").classList.add("logo");
if (G.series && chapName) { $("tChap").textContent = chapName; $("tChap").hidden = false; }
var saved = load();
if (saved && saved.st) { st = saved.st; st.found = st.found || {}; st.counts = st.counts || {}; st.bond = st.bond || {}; }
if (!st.look) st.look = { hair: HAIRS[0], shirt: SHIRTS[0] };
function drawTitleArt() { var art = $("titleArt").getContext("2d"); art.clearRect(0, 0, 16, 16); art.drawImage(personImg(st.look, "down", 0), 0, 0); }
drawTitleArt();
// 내 모습 고르기: 머리 모양, 머리 색, 옷 색, 바지/치마를 하나씩 돌려 가며 바꾼다
function nextOf(list, v) { return list[(Math.max(0, list.indexOf(v)) + 1) % list.length]; }
function lookSet(k, v) { st.look[k] = v; drawTitleArt(); blip(); }
$("styleBtn").addEventListener("click", function () { lookSet("style", nextOf(STYLES, st.look.style || "short")); });
$("hairBtn").addEventListener("click", function () { lookSet("hair", nextOf(HAIRS, st.look.hair)); });
$("shirtBtn").addEventListener("click", function () { lookSet("shirt", nextOf(SHIRTS, st.look.shirt)); });
$("skirtBtn").addEventListener("click", function () { lookSet("skirt", !st.look.skirt); });
if (saved && saved.st && (saved.st.q > 0 || saved.st.items.length)) { $("startBtn").textContent = "이어서 하기"; $("newBtn").hidden = false; }
function begin(fresh) {
  if (fresh) { var look = st.look; st = freshState(); st.look = look; }
  if (!fresh && saved && maps[saved.map]) { P.map = saved.map; P.x = saved.x; P.y = saved.y; P.dir = saved.dir || "down"; }
  else { P.map = S0.map; P.x = S0.x; P.y = S0.y; P.dir = S0.dir || "down"; }
  $("title").hidden = true; audio();
  if (pref() !== "off") chipStart(); else soundBtn();
  placeEncounters(); updateHud(); updateQuest(); updateBag(); save();
  if (fresh || !saved) talk("", G.intro || ["방향 버튼으로 걸어 다니고, 사람이나 물건 앞에서 A 를 눌러 보세요."], null);
}
$("startBtn").addEventListener("click", function () { begin(false); });
$("newBtn").addEventListener("click", function () { begin(true); });
soundBtn(); resize(); updateHud(); updateQuest(); updateBag();
requestAnimationFrame(frame);
if (location.hash === "#debug") window.GAME = { P: P, personImg: personImg, st: function () { return st; }, busy: busy, others: function () { return others; }, net: net,
  talk: talk, elevatorMenu: elevatorMenu, openBag: openBag, startBattle: startBattle, encById: encById, warp: warp, showInvite: showInvite, toast: toast };   // 자동 시험용
