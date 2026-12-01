// 예임 GO · 도트 그림: 바닥과 벽(TILE), 물건(THING), 가방 아이템(ICON), 사람(personImg)
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

/* ---------- 그림: 바닥과 벽 (한 칸 16x16, 코드로 그림) ---------- */
function paint(fn) {
  var c = document.createElement("canvas"); c.width = c.height = TS;
  var g = c.getContext("2d");
  fn(function (x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }, g);
  return c;
}
function floor(R) { R(0, 0, 16, 16, "#dcd6c8"); R(0, 15, 16, 1, "#cdc6b5"); R(15, 0, 1, 16, "#cdc6b5"); }
function wood(R) { R(0, 0, 16, 16, "#c9a271"); [0, 4, 8, 12].forEach(function (y, i) { R(0, y + 3, 16, 1, "#b48d5c"); R((i * 6 + 3) % 16, y, 1, 3, "#b48d5c"); }); }
function cabinet(R) { R(0, 0, 16, 16, "#5a3d22"); R(1, 0, 14, 15, "#cfdde4"); R(1, 0, 14, 1, "#8a5f37"); R(13, 1, 1, 13, "#eef5f8"); R(0, 15, 16, 1, "#3a2717"); }
function wall(R) { R(0, 0, 16, 16, "#efe6d4"); R(0, 0, 16, 3, "#a2937b"); R(0, 13, 16, 3, "#d6c9b0"); }
var TILE = {
  ".": floor,
  ",": wood,
  "_": function (R) { R(0, 0, 16, 16, "#e6bcac"); R(0, 15, 16, 1, "#d3a594"); R(15, 0, 1, 16, "#d3a594"); },
  "#": wall,
  "w": function (R) { wall(R); R(3, 4, 10, 8, "#cfe6f2"); R(3, 4, 3, 8, "#f7f7f7"); R(10, 4, 3, 8, "#f7f7f7"); R(3, 11, 10, 1, "#b9a98d"); },
  "x": function (R) { wall(R); R(5, 4, 6, 10, "#ffe6a8"); R(7, 4, 2, 10, "#8a5a33"); R(5, 7, 6, 2, "#8a5a33"); },
  "b": function (R) {
    R(0, 0, 16, 16, "#6b4a2b"); R(1, 1, 14, 6, "#3a2717"); R(1, 9, 14, 6, "#3a2717");
    var cs = ["#c0392b", "#2f6f9f", "#e0ad4e", "#4f8a3c", "#8e5ea2", "#ecf0f1"];
    for (var i = 0; i < 7; i++) { R(1 + i * 2, 2 + (i % 2), 2, 5 - (i % 2), cs[i % 6]); R(1 + i * 2, 10 + ((i + 1) % 2), 2, 5 - ((i + 1) % 2), cs[(i + 3) % 6]); }
  },
  "h": function (R) { floor(R); R(0, 4, 16, 9, "#8a5a33"); R(0, 4, 16, 3, "#6b4426"); R(0, 12, 16, 1, "#5a381f"); },
  // 마루 위의 긴 의자 (둘레가 마루인 곳)
  "h,": function (R) { wood(R); R(0, 4, 16, 9, "#8a5a33"); R(0, 4, 16, 3, "#6b4426"); R(0, 12, 16, 1, "#5a381f"); },
  "t": function (R) { wood(R); R(1, 2, 14, 12, "#9c6a3c"); R(1, 12, 14, 2, "#7a4f2a"); R(2, 3, 12, 1, "#b88250"); },
  "c": function (R) { wood(R); R(4, 3, 8, 3, "#a9b43d"); R(4, 6, 8, 6, "#c8d455"); R(4, 12, 1, 3, "#555"); R(11, 12, 1, 3, "#555"); },
  "k": function (R) { wood(R); R(0, 3, 16, 13, "#2f333a"); R(0, 3, 16, 3, "#5b616b"); R(0, 15, 16, 1, "#1d2025"); },
  "p": function (R) { floor(R); R(5, 11, 6, 5, "#a0522d"); R(3, 3, 10, 9, "#4f8a3c"); R(5, 1, 6, 4, "#5fa04a"); R(2, 6, 3, 4, "#3f7330"); R(11, 5, 3, 4, "#3f7330"); },
  "g": function (R) { floor(R); R(2, 0, 12, 16, "rgba(150,210,230,.55)"); R(0, 0, 2, 16, "#8fa9b6"); R(14, 0, 2, 16, "#8fa9b6"); R(7, 6, 2, 5, "#b0b0b0"); },
  "D": function (R) { floor(R); R(0, 0, 2, 16, "#7a4b2a"); R(14, 0, 2, 16, "#7a4b2a"); R(3, 4, 10, 8, "#a77852"); R(4, 5, 8, 6, "#b98a62"); },
  "E": function (R) { R(0, 0, 16, 16, "#6e6e69"); R(1, 2, 14, 14, "#c9c6bd"); R(7, 2, 2, 14, "#8d8a82"); R(1, 0, 14, 2, "#4a4a46"); R(12, 0, 2, 2, "#7fe0a0"); },
  // 거울 벽, 스크린 벽(가벽), 악기 수납장
  "M": function (R) { wall(R); R(1, 3, 14, 11, "#9ec3d6"); R(1, 3, 14, 1, "#6f8a99"); R(3, 5, 2, 6, "#e6f2f8"); R(6, 5, 1, 3, "#e6f2f8"); R(1, 13, 14, 1, "#7d98a6"); },
  "v": function (R) { wall(R); R(0, 2, 16, 12, "#2a2d31"); R(0, 3, 16, 10, "#3c4a5e"); R(0, 12, 16, 1, "#1d2025"); },
  // 악기 수납장: 유리문 너머로 악기가 보인다. 칸마다 바이올린, 트럼펫, 첼로를 돌아가며 (tileKey 에서 m0, m1, m2)
  "m0": function (R) { cabinet(R); R(7, 1, 2, 5, "#3a2717"); R(6, 1, 4, 1, "#3a2717"); R(5, 6, 6, 3, "#b5652e"); R(6, 9, 4, 1, "#b5652e"); R(5, 10, 6, 4, "#b5652e"); R(6, 7, 1, 2, "#3a2717"); R(9, 11, 1, 2, "#3a2717"); R(7, 6, 1, 8, "#e0c080"); },
  "m1": function (R) { cabinet(R); R(2, 8, 9, 2, "#e0ad4e"); R(11, 5, 3, 8, "#f0c94a"); R(12, 6, 1, 6, "#c99a3a"); R(4, 5, 1, 3, "#c99a3a"); R(6, 5, 1, 3, "#c99a3a"); R(8, 5, 1, 3, "#c99a3a"); R(1, 8, 1, 2, "#9aa3ad"); },
  "m2": function (R) { cabinet(R); R(7, 1, 2, 5, "#3a2717"); R(4, 6, 8, 4, "#8a4a22"); R(5, 10, 6, 1, "#8a4a22"); R(4, 11, 8, 3, "#8a4a22"); R(7, 6, 1, 8, "#e0c080"); R(7, 14, 2, 1, "#555"); },
  // 탁구대: 두 칸(PP)을 위에서 본 모습. 왼쪽 칸 오른쪽 끝에 네트
  "P<": function (R) { wood(R); R(1, 3, 15, 10, "#1f5a3a"); R(2, 4, 14, 8, "#2e7d4f"); R(2, 4, 14, 1, "#f4f1ea"); R(2, 11, 14, 1, "#f4f1ea"); R(2, 4, 1, 8, "#f4f1ea"); R(2, 7, 14, 1, "#e6efe9"); R(14, 2, 2, 12, "#2a2d31"); R(14, 3, 1, 10, "#d9dcdf"); R(5, 6, 2, 2, "#fbf7ee"); },
  "P>": function (R) { wood(R); R(0, 3, 15, 10, "#1f5a3a"); R(0, 4, 14, 8, "#2e7d4f"); R(0, 4, 14, 1, "#f4f1ea"); R(0, 11, 14, 1, "#f4f1ea"); R(13, 4, 1, 8, "#f4f1ea"); R(0, 7, 14, 1, "#e6efe9"); R(9, 8, 3, 3, "#c0392b"); R(10, 11, 1, 2, "#6b4426"); },
  "L": function (R) { R(0, 0, 16, 16, "#e6bcac"); R(3, 2, 10, 13, "#8a5a33"); R(3, 2, 10, 2, "#a8703f"); R(7, 6, 2, 7, "#e0c080"); R(5, 8, 6, 2, "#e0c080"); },
  // 엘리베이터 두 칸(EE)은 왼쪽 문, 오른쪽 문으로 나눠 그린다. 가운데 틈이 문이 열리는 곳
  "E<": function (R) {
    wall(R); R(1, 0, 15, 16, "#5f6368"); R(3, 1, 13, 2, "#2a2d31"); R(13, 1, 2, 1, "#7fe0a0");
    R(3, 4, 13, 12, "#b9bec4"); R(4, 5, 1, 10, "#e3e7eb"); R(3, 4, 13, 1, "#8d939a"); R(15, 4, 1, 12, "#30343a");
  },
  "E>": function (R) {
    wall(R); R(0, 0, 15, 16, "#5f6368"); R(0, 1, 13, 2, "#2a2d31"); R(1, 2, 2, 1, "#f0b44a");
    R(0, 4, 13, 12, "#b9bec4"); R(11, 5, 1, 10, "#e3e7eb"); R(0, 4, 13, 1, "#8d939a"); R(0, 4, 1, 12, "#30343a");
    R(14, 7, 2, 4, "#3a3d42"); R(14, 8, 1, 1, "#f0c040"); R(14, 9, 1, 1, "#f0c040");
  },
  // 계단: 올라가는 계단은 밝게, 내려가는 계단은 어둡게. 위에 화살표를 따로 얹는다 (drawStairsSign)
  "s": function (R) { R(0, 0, 16, 16, "#bdb6a6"); for (var y = 1; y < 16; y += 3) { R(0, y, 16, 1, "#8c8576"); R(0, y + 1, 16, 1, "#d2ccbe"); } },
  "s^": function (R) { R(0, 0, 16, 16, "#d8d1c1"); for (var y = 0; y < 16; y += 4) { R(0, y, 16, 1, "#f3eee3"); R(0, y + 3, 16, 1, "#a89f8c"); } R(0, 0, 1, 16, "#8c8576"); R(15, 0, 1, 16, "#8c8576"); },
  "sv": function (R) { R(0, 0, 16, 16, "#8a8373"); for (var y = 0; y < 16; y += 4) { R(0, y, 16, 1, "#a69e8c"); R(0, y + 3, 16, 1, "#5e584c"); } R(0, 0, 1, 16, "#4a453c"); R(15, 0, 1, 16, "#4a453c"); },
  " ": function (R) { R(0, 0, 16, 16, "#20242b"); }
};
var SOLID = "#wxbhtckpELMvmP ";
var tileCache = {};
// 이웃 칸에 따라 그림을 고른다 (엘리베이터 왼쪽/오른쪽 문, 계단 위/아래)
function tileKey(m, x, y) {
  var ch = tileAt(m, x, y);
  if (ch === "E") return tileAt(m, x + 1, y) === "E" ? "E<" : tileAt(m, x - 1, y) === "E" ? "E>" : "E";
  if (ch === "P") return tileAt(m, x + 1, y) === "P" ? "P<" : "P>";
  if (ch === "m") return "m" + (y % 3);
  if (ch === "h" && (tileAt(m, x, y - 1) === "," || tileAt(m, x, y + 1) === ",")) return "h,";
  if (ch === "s") { var sw = stairsAt(m, x, y); if (sw && sw.way) return sw.way === "up" ? "s^" : "sv"; }
  return ch;
}
function tileImg(ch) { if (!TILE[ch]) ch = " "; return tileCache[ch] || (tileCache[ch] = paint(TILE[ch])); }

/* ---------- 그림: 악기와 물건 ---------- */
var THING = {
  piano: function (R) { R(1, 3, 14, 9, "#1d1d1f"); R(2, 8, 12, 4, "#f4f1ea"); for (var x = 3; x < 14; x += 2) R(x, 8, 1, 2, "#1d1d1f"); R(3, 12, 1, 3, "#444"); R(12, 12, 1, 3, "#444"); },
  keys: function (R) { R(1, 4, 14, 8, "#b33a3a"); R(2, 8, 12, 3, "#f4f1ea"); for (var x = 3; x < 14; x += 2) R(x, 8, 1, 2, "#1d1d1f"); R(3, 12, 1, 3, "#444"); R(12, 12, 1, 3, "#444"); },
  drums: function (R) { R(4, 6, 8, 8, "#c9c6bd"); R(5, 7, 6, 6, "#e8e4da"); R(1, 3, 5, 3, "#d4a83a"); R(10, 2, 5, 3, "#d4a83a"); R(1, 10, 4, 4, "#b0aca0"); R(11, 10, 4, 4, "#b0aca0"); },
  bass: function (R) { R(7, 0, 2, 9, "#d9c08f"); R(6, 0, 4, 2, "#2f5f9f"); R(4, 8, 8, 7, "#2f5f9f"); R(5, 9, 6, 5, "#4f85c5"); R(7, 11, 2, 1, "#ddd"); },
  eguitar: function (R) { R(7, 0, 2, 9, "#d9c08f"); R(6, 0, 4, 2, "#222"); R(4, 8, 8, 7, "#c0392b"); R(5, 9, 6, 5, "#e74c3c"); R(6, 11, 4, 1, "#eee"); },
  aguitar: function (R) { R(7, 0, 2, 8, "#6b4426"); R(6, 0, 4, 2, "#3a2717"); R(3, 7, 10, 8, "#d2a160"); R(4, 8, 8, 6, "#e3b878"); R(7, 10, 2, 2, "#3a2717"); },
  cafe: function (R) { R(0, 3, 16, 13, "#2f333a"); R(0, 3, 16, 3, "#5b616b"); R(3, 0, 10, 9, "#d7d7d2"); R(4, 1, 8, 2, "#9aa3ad"); R(5, 5, 2, 3, "#333"); R(9, 5, 2, 3, "#333"); R(6, 9, 4, 3, "#f4f1ea"); },
  aircon: function (R) { R(2, 0, 12, 15, "#d9dcdf"); R(3, 1, 10, 13, "#f2f4f5"); R(4, 11, 8, 1, "#9aa3ad"); R(4, 9, 8, 1, "#b9c0c7"); R(11, 2, 1, 1, "#7fe0a0"); },
  sign: function (R) { R(3, 3, 10, 9, "#6b4a2b"); R(4, 4, 8, 7, "#f4ead2"); R(5, 6, 6, 1, "#8a7a63"); R(5, 8, 4, 1, "#8a7a63"); }
};
/* ---------- 그림: 가방 아이템 (16x16). items 의 icon 으로 고르고, color 로 겉 색을 바꾼다 ---------- */
var ICON = {
  bible: function (R, g, col) {
    col = col || "#2f5fae";
    R(3, 2, 10, 12, "#2a2420"); R(4, 2, 9, 11, col); R(3, 2, 2, 12, shade(col, 0.6));
    R(5, 13, 8, 1, "#f4f1ea"); R(12, 3, 1, 10, shade(col, 0.8));
    R(8, 4, 2, 7, "#f0c94a"); R(6, 6, 6, 2, "#f0c94a");
  },
  coupon: function (R, g, col) {
    col = col || "#e0ad4e";
    R(0, 4, 16, 9, "#2a2420"); R(1, 5, 14, 7, col); g.clearRect(0, 7, 1, 3); g.clearRect(15, 7, 1, 3);
    R(3, 7, 5, 4, "#fbf7ee"); R(8, 8, 1, 2, "#fbf7ee"); R(4, 7, 3, 1, "#6b4426"); R(3, 11, 6, 1, shade(col, 0.7));
    for (var y = 5; y < 12; y += 2) R(10, y, 1, 1, shade(col, 0.6));
    R(12, 7, 2, 1, "#fbf7ee"); R(12, 9, 2, 1, "#fbf7ee");
  },
  ticket: function (R, g, col) {
    col = col || "#f4ead2";
    R(1, 1, 14, 14, "#b89a5e"); R(2, 2, 12, 12, col);
    R(5, 5, 6, 5, "#ffffff"); R(5, 5, 6, 1, "#6b4426"); R(11, 6, 1, 2, "#ffffff"); R(4, 10, 8, 1, "#b89a5e");
    R(6, 2, 1, 2, "#c9a96a"); R(9, 2, 1, 2, "#c9a96a"); R(4, 12, 8, 1, "#c0392b");
  },
  candy: function (R, g, col) {
    col = col || "#e8506a";
    R(1, 6, 3, 5, "#2a2420"); R(12, 6, 3, 5, "#2a2420"); R(2, 7, 2, 3, col); R(12, 7, 2, 3, col);
    R(4, 4, 8, 9, "#2a2420"); R(5, 5, 6, 7, col); R(6, 6, 2, 2, "#ffd6de"); R(5, 10, 6, 1, shade(col, 0.75));
  },
  plane: function (R, g, col) {
    col = col || "#fbf7ee";
    ["..oo............", "..owoo..........", "...owwoo........", "...owwwwoo......", "....owwwwwoo....", "....oggggggwoo..",
     "....owwwwwoo....", "...owwwwoo......", "...owwoo........", "..owoo..........", "..oo............"].forEach(function (r, y) {
      for (var x = 0; x < 16; x++) if (r[x] !== ".") R(x, y + 2, 1, 1, r[x] === "o" ? "#2a2420" : r[x] === "g" ? "#9aa3ad" : col);
    });
  },
  box: function (R, g, col) { col = col || "#c9a271"; R(2, 4, 12, 10, "#2a2420"); R(3, 5, 10, 8, col); R(7, 5, 2, 8, shade(col, 0.7)); }
};
var iconCache = {};
function itemImg(id) {
  if (iconCache[id]) return iconCache[id];
  var it = id === "ticket" ? { icon: "ticket" } : (ITEMS[id] || {}), fn = ICON[it.icon || id] || ICON.box;
  var c = document.createElement("canvas"); c.width = c.height = TS;
  var g = c.getContext("2d");
  fn(function (x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }, g, it.color);
  return (iconCache[id] = c);
}
function iconEl(id, px) {
  var c = document.createElement("canvas"); c.width = c.height = TS; c.className = "ico";
  c.getContext("2d").drawImage(itemImg(id), 0, 0);
  c.style.width = c.style.height = (px || 36) + "px";
  return c;
}
var INST_THING = { piano: "piano", keys2: "keys", drums: "drums", bass: "bass", eguitar: "eguitar", aguitar: "aguitar" };
var thingCache = {};
function thingImg(name) { return thingCache[name] || (thingCache[name] = THING[name] ? paint(THING[name]) : null); }

/* ---------- 그림: 사람 (16x16 도트. o 테두리, h 머리, s 피부, e 눈, c 옷, d 옷 그늘, p 바지, f 신발) ---------- */
var BODY = [
  "...occcccccco...",
  "..ocdccccccdco..",
  "..osccccccccso..",
  "...oppppppppo..."];
var LEGS0 = ["...opppoopppo...", "...offo..offo...", "....oo....oo...."];
var LEGS1 = ["...opppoopppo...", "...offo..oppo...", "....oo...offo..."];
var HEAD_DOWN = ["................", ".....oooooo.....", "....ohhhhhho....", "...ohhhhhhhho...", "...ohhhhhhhho...",
  "...ohssssssho...", "...osesssseso...", "....osssssso....", ".....oossoo....."];
var HEAD_UP = ["................", ".....oooooo.....", "....ohhhhhho....", "...ohhhhhhhho...", "...ohhhhhhhho...",
  "...ohhhhhhhho...", "...ohhhhhhhho...", "....ohhhhhho....", ".....oossoo....."];
var SIDE = ["................", ".....ooooo......", "....ohhhhho.....", "...ohhhhhhho....", "...ohhhhhhho....",
  "...ohhhhsssso...", "...ohhhssseso...", "....ohssssso....", ".....oossoo.....",
  "....occcccco....", "....occcdcco....", "....occcscco....", "....oppppppo...."];
var SIDE_LEGS0 = ["....opppppo.....", ".....offfo......", ".....oooo......."];
var SIDE_LEGS1 = ["...opppoppo.....", "...offo.offo....", "...oo....oo....."];
var POSE = {
  down: [HEAD_DOWN.concat(BODY, LEGS0), HEAD_DOWN.concat(BODY, LEGS1)],
  up: [HEAD_UP.concat(BODY, LEGS0), HEAD_UP.concat(BODY, LEGS1)],
  right: [SIDE.concat(SIDE_LEGS0), SIDE.concat(SIDE_LEGS1)]
};
function shade(hex, k) {
  var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return "rgb(" + Math.round(r * k) + "," + Math.round(g * k) + "," + Math.round(b * k) + ")";
}
// 머리 모양: 기본(short) 그림에서 바뀌는 줄만 적는다 (줄 번호: 내용). 왼쪽 보기는 오른쪽 그림을 뒤집어 쓴다
var HAIR = {
  bob: { down: { 5: "..ohhsssssshho..", 6: "..ohsessssesho..", 7: "..ohossssssoho..", 8: "...o.oossoo.o..." },
    up: { 7: "...ohhhhhhhho...", 8: "....oooooooo...." }, right: { 7: "...ohhssssso....", 8: "...oooossoo....." } },
  long: { down: { 5: "..ohhsssssshho..", 6: "..ohsessssesho..", 7: "..ohhsssssshho..", 8: "..ohhoossoohho..", 9: "..ohccccccccho..", 10: "..ohdccccccdho.." },
    up: { 8: "...ohhhhhhhho...", 9: "...ohhhhhhhho...", 10: "..ochhhhhhhhco.." },
    right: { 7: "...ohhssssso....", 8: "...ohhossoo.....", 9: "...ohhccccco....", 10: "...ohhccdcco...." } },
  tail: { down: { 3: "...ohhhhhhhhho..", 4: "...ohhhhhhhhhho.", 5: "...ohsssssshoho.", 6: "...osessssesoho.", 7: "....osssssso.o.." },
    up: { 3: "..ohhhhhhhhho...", 4: ".ohhhhhhhhhho...", 5: ".ohohhhhhhhho...", 6: ".ohohhhhhhhho...", 7: "..o.ohhhhhho...." },
    right: { 4: ".ohhhhhhhhho....", 5: ".ohhhhhhsssso...", 6: ".ohohhhssseso...", 7: ".ohoohssssso....", 8: "..o..oossoo....." } }
};
var STYLES = ["short", "bob", "long", "tail"];
var SKIRT = { down: "..okkkkkkkkkko..", up: "..okkkkkkkkkko..", right: "...okkkkkkko...." };
var spriteCache = {};
// look: hair, shirt, pants, shoes 색 · style 머리 모양(short, bob, long, tail) · skirt 치마(true 또는 색) · kid 아이(작은 몸) · accent 후드 끈 색
function personImg(look, dir, frame) {
  look = look || {};
  var key = JSON.stringify(look) + dir + frame;
  if (spriteCache[key]) return spriteCache[key];
  var shirt = look.shirt || "#3a6fb5", side = dir === "left" ? "right" : dir, flip = dir === "left";
  var pants = look.pants || "#3b4252";
  var pal = { o: "#2a2420", h: look.hair || "#2b2b2b", s: "#f2c9a0", e: "#2a2420", c: shirt, d: shade(shirt, 0.75), p: pants, f: look.shoes || "#3a3a3a",
    k: typeof look.skirt === "string" ? look.skirt : shade(shirt, 0.62) };
  var rows = POSE[side][frame].slice(), over = (HAIR[look.style] || {})[side] || {};
  Object.keys(over).forEach(function (y) { rows[y] = over[y]; });
  if (look.skirt) { rows[12] = SKIRT[side]; rows[13] = SKIRT[side]; rows[14] = rows[14].replace(/p/g, "s"); }
  // 덧그림 (원래 줄 번호 기준): 후드 끈
  var pts = [];
  if (look.accent) (side === "up" ? [[3, 10], [12, 10]] : side === "down" ? [[6, 10], [6, 11], [9, 10], [9, 11], [3, 10], [12, 10]] : [[5, 11], [6, 11], [7, 11]]).forEach(function (q) { pts.push([q[0], q[1], look.accent]); });
  rows = rows.map(function (r, y) { return r.split(""); });
  pts.forEach(function (q) { rows[q[1]][q[0]] = q[2]; });
  // 아이: 몸통 한 줄, 다리 한 줄을 빼서 두 칸 작게
  if (look.kid) { rows.splice(13, 1); rows.splice(10, 1); rows.unshift([], []); }
  return (spriteCache[key] = paint(function (R) {
    rows.forEach(function (row, y) {
      for (var x = 0; x < 16; x++) { var ch = row[x], col = pal[ch] || (ch && ch.length > 1 ? ch : null); if (col) R(flip ? 15 - x : x, y, 1, 1, col); }
    });
  }));
}
// 내 캐릭터 모습: 처음 시작할 때 고르고(모습 바꾸기) 저장한다. 함께 접속한 사람에게도 이 모습으로 보인다
var HAIRS = ["#2b2b2b", "#5a3a22", "#8a5a2b", "#c9a24e", "#6b6b6b"];
var SHIRTS = ["#e0ad4e", "#c0392b", "#3a6fb5", "#4f8a3c", "#8e5ea2", "#e07a9a", "#1f2a44"];
