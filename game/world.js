// 예임 GO · 지도(maps, 계단), 진행 상태와 저장
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

/* ---------- 지도 ---------- */
var maps = {};
Object.keys(G.maps).forEach(function (id) {
  var m = G.maps[id], w = 0;
  m.rows.forEach(function (r) { w = Math.max(w, r.length); });
  var objs = (m.objects || []).map(function (o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; });
  maps[id] = { id: id, name: m.name || id, rows: m.rows, w: w, h: m.rows.length, areas: m.areas || [], objs: objs };
  // 계단: stairs 하나 또는 여러 개(배열). 여러 개면 at: {x, y, w, h} 로 어느 s 칸이 어느 계단인지 적는다
  // 방향: way ("up"/"down"), 없으면 층 번호(예: 4f → 3f 는 내려감)로 짐작
  maps[id].stairs = (m.stairs ? [].concat(m.stairs) : []).map(function (sx) {
    var a = parseInt(id, 10), b = parseInt(sx.to, 10), bx = null;
    m.rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === "s" && (!sx.at || inBox(sx.at, sx.at.map, x, y))) {
      if (!bx) bx = { x0: x, y0: y, x1: x, y1: y }; else { bx.x0 = Math.min(bx.x0, x); bx.y0 = Math.min(bx.y0, y); bx.x1 = Math.max(bx.x1, x); bx.y1 = Math.max(bx.y1, y); }
    } });
    return { sx: sx, way: sx.way || (a && b ? (b > a ? "up" : "down") : ""), box: bx };
  });
});
function stairsAt(m, x, y) {
  for (var i = 0; i < m.stairs.length; i++) { var b = m.stairs[i].box; if (b && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return m.stairs[i]; }
  return null;
}
function tileAt(m, x, y) { var r = m.rows[y]; return r && r[x] !== undefined ? r[x] : " "; }
function objAt(m, x, y) { for (var i = 0; i < m.objs.length; i++) if (m.objs[i].x === x && m.objs[i].y === y) return m.objs[i]; return null; }
function walkable(m, x, y) { return SOLID.indexOf(tileAt(m, x, y)) < 0 && !objAt(m, x, y); }
function areaAt(m, x, y) {
  for (var i = 0; i < m.areas.length; i++) { var a = m.areas[i]; if (x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h) return a; }
  return null;
}
function inBox(b, map, x, y) { return b && b.map === map && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }

/* ---------- 상태와 저장 (저장이 안 되는 브라우저에서도 동작) ---------- */
var S0 = G.start || { map: Object.keys(maps)[0], x: 1, y: 1, dir: "down" };
var P = { map: S0.map, x: S0.x, y: S0.y, dir: S0.dir || "down", moving: false, fx: 0, fy: 0, t: 0, step: 0 };
var QUESTS = G.quests || [], ITEMS = G.items || {};
var st = freshState();
function freshState() { return { q: 0, items: [], ev: {}, given: {}, found: {}, counts: {}, bond: {}, ticket: null, look: { hair: HAIRS[0], shirt: SHIRTS[0] } }; }
function load() { try { return JSON.parse(localStorage.getItem("tour.game2") || "null"); } catch (e) { return null; } }
function save() {
  try { localStorage.setItem("tour.game2", JSON.stringify({ st: st, map: P.map, x: P.x, y: P.y, dir: P.dir })); } catch (e) {}
}
function has(item) { return st.items.indexOf(item) >= 0; }
function addItem(item) {
  if (!has(item)) st.items.push(item);
  if ((ITEMS[item] || {}).total) st.counts[item] = (st.counts[item] || 0) + 1;   // 여러 개 모으는 아이템 (예: 사탕)
  updateBag(); emit("get:" + item);
}
function findKey(f) { return f.map + ":" + f.x + "," + f.y; }
function dropItem(item) { st.items = st.items.filter(function (i) { return i !== item; }); updateBag(); }

var cv = $("cv"), ctx = cv.getContext("2d"), VW = 11, VH = 13;
var STEP_MS = 210;
