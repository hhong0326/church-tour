// 예임 GO · 미니게임: 종이비행기 기록 겨루기 (3층 기록판, config 의 planeboard)
// 1장 하준이와 하던 멀리 날리기와 같다: A 를 세 번 눌러 접고, 막대가 초록색일 때 A 로 날린다.
// 함께하기 구역이면 내 기록이 거기 있는 사람들에게 잠깐 보이고(머리 위 "✈ 12m"), 지금 그 방의 최고 기록(빨간 깃발)과 겨룬다.
// 서버가 없어도 혼자 날려 내 최고 기록을 남길 수 있다. 이름은 오가지 않고 숫자 하나만 보낸다.
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

// 기록판 앞에서 A: 기록을 보여 주고, 종이비행기가 있으면 날려 볼지 묻는다
function planeBoard(o) {
  var need = o.need || "plane", mine = KEEP.planeBest || 0, n = Object.keys(others).length;
  var ls = ["종이비행기 기록판이에요. 여기서 멀리 날리기를 겨뤄요."];
  if (net.inZone) ls.push(net.best ? "지금 여기 있는 사람들의 최고 기록: " + net.best + "m" : (n ? "아직 아무도 날리지 않았어요. 첫 기록을 남겨 볼까요?" : "지금은 혼자예요. 기록을 남겨 두면 다음 사람이 도전해요."));
  if (mine) ls.push("내 최고 기록: " + mine + "m");
  if (!has(need)) return talk("", ls.concat(["종이비행기가 있으면 날려 볼 수 있어요.", "(1장에서 하준이와 친해지면 받아요)"]), null);
  talk("", ls, function () {
    openMenu("날려 볼까요?", [{ label: "종이비행기 날리기", pick: function () { startMini("planefly", null, {}); } }, { label: "다음에 할게요" }]);
  });
}
MINI.planefly = {
  title: "종이비행기 기록 겨루기", tag: "3층",
  start: function (B) { this.fold(B); },
  fold: function (B) { B.mode = "fold"; B.folds = 0; B.mine = null; B.best = net.inZone ? net.best : 0; B.info = "A 를 세 번 눌러 종이를 접어요 (0/3)"; bHud(); },
  a: function (B) {
    if (B.mode === "fold") {
      B.folds++; blip();
      if (B.folds < 3) B.info = "A 를 세 번 눌러 종이를 접어요 (" + B.folds + "/3)";
      else { B.mode = "aim"; B.aimT = performance.now(); B.info = "막대가 초록색에 올 때 A 를 눌러 날려요!"; }
      return bHud();
    }
    if (B.mode === "aim") {
      B.mine = Math.round(3 + 17 * Math.max(0, 1 - Math.abs(needle() - 0.8) / 0.3));
      B.mode = "fly"; B.flyT = performance.now(); B.info = ""; bHud(); whoosh();
    }
  },
  tap: function (x, y, B) { this.a(B); },
  landed: function (B) {
    var self = this, d = B.mine, old = KEEP.planeBest || 0, top = B.best;
    B.mode = "land"; B.info = "내 기록 " + d + "m" + (top ? " · 여기 최고 " + top + "m" : ""); bHud();
    if (d > old) { KEEP.planeBest = d; saveKeep(); }
    // 함께 있는 사람들에게 기록을 알린다 (숫자 하나). 내 머리 위에도 잠깐
    if (net.inZone) { netSend({ t: "plane", d: d }); net.best = Math.max(net.best, d); myEmo = { text: "✈ " + d + "m", until: performance.now() + 3500 }; }
    var ls = ["종이비행기가 " + d + "m 날아갔어요!"];
    if (net.inZone && d > top && (top || Object.keys(others).length)) { ls.push(top ? "여기 최고 기록 " + top + "m 를 넘었어요! 새 최고 기록!" : "여기 첫 기록이에요!"); fanfare(); }
    else if (d > old && old) { ls.push("내 최고 기록을 새로 썼어요!"); ding(); }
    else if (top && d <= top) ls.push("여기 최고 기록은 " + top + "m. 조금만 더!");
    setTimeout(function () {
      if (!B || B.mini !== self) return;
      talk("", ls, function () {
        openMenu("한 번 더 날릴까요?", [{ label: "한 번 더", pick: function () { self.fold(B); } }, { label: "그만할게요", pick: function () { endMini(false); } }]);
      });
    }, reduce ? 0 : 600);
  },
  draw: function (g, now, B) {
    bRoom(g);
    for (var m = 5; m <= 20; m += 5) { g.fillStyle = "#b8ad97"; g.fillRect(Math.round(PX0 + m * PXM), 66, 1, 4); }
    if (B.best) bFlag(B.best, "#e53935");   // 지금 여기 최고 기록
    g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(12, 49, 20, 3);
    g.drawImage(personImg(st.look, "right", 0), 0, 0, 16, 16, 6, 18, 32, 32);
    if (B.mode === "fold") {
      var f = B.folds;
      if (f === 0) { g.fillStyle = "#2a2420"; g.fillRect(33, 31, 8, 8); g.fillStyle = "#fbf7ee"; g.fillRect(34, 32, 6, 6); }
      else if (f === 1) bRows(["o.......", "owo.....", "owwwo...", "owwwwwo.", "oooooooo"], 33, 32);
      else bRows(PLANE, 33, 32);
    }
    if (B.mode === "aim") {
      bRows(PLANE, 33, 32);
      var s = needle();
      g.fillStyle = "#2a2420"; g.fillRect(23, 6, 82, 8);
      g.fillStyle = "#fbf7ee"; g.fillRect(24, 7, 80, 6);
      g.fillStyle = "#f0c040"; g.fillRect(24 + 80 * 0.6, 7, 80 * 0.4, 6);
      g.fillStyle = "#4caf50"; g.fillRect(24 + 80 * 0.72, 7, 80 * 0.16, 6);
      g.fillStyle = "#2a2420"; g.fillRect(Math.round(23 + 80 * s), 4, 2, 12);
    }
    if (B.mode === "fly" || B.mode === "land") {
      var t = Math.min(1, (now - B.flyT) / 1300), dx = B.mine * PXM;
      bRows(PLANE, Math.round(PX0 + dx * t), Math.round(32 + (58 - 32) * t - 22 * Math.sin(Math.PI * t)));
      if (t >= 1) { bFlag(B.mine, "#2f5fae"); if (B.mode === "fly") this.landed(B); }
    }
  }
};
