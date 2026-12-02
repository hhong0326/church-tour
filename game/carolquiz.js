// 예임 GO · 미니게임: 캐럴 맞히기 (2장, 음악작업실)
// 한 소절을 듣고 어느 곡인지 고른다. 틀려도 다시 들을 수 있다.
// 만남 화면 음악이 흐르다가, 소절을 들려주는 동안만 멈추고 끝나면 다시 이어진다.
// gameOpt: { look(문제 내는 사람 모습), questions: [{ notes: "G4:1.5 A4:0.5 …", tempo, answer, options: [곡 이름…] }], done: [대사] }
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

MINI.carolquiz = {
  title: "캐럴 맞히기", tag: "음악작업실", flash: true,
  start: function (B) {
    var self = this;
    B.round = 0; B.notes = []; B.mode = "intro";
    chipSwap(BATTLE_BGM);
    B.info = "잘 들어 보세요!"; bHud();
    B.timer = setTimeout(function () { self.listen(B); }, 1200);
  },
  q: function (B) { return (B.opt.questions || [])[B.round]; },
  // 소절 들려주기: 배경 음악을 멈추고 가락만 들려준다
  listen: function (B) {
    var self = this, q = this.q(B), a = audio();
    if (!q) return endMini(true);
    B.mode = "play"; B.info = "♪ 듣는 중… (" + (B.round + 1) + "/" + B.opt.questions.length + ")"; bHud();
    chipPause(true);
    var spb = 60 / (q.tempo || 100), t = 0.5, now = performance.now();
    B.notes = [];
    parseTimed(q.notes).forEach(function (n) {
      if (n[0] != null) {
        if (a) beep(n[0], a.currentTime + t, n[1] * spb * 0.9, "pulse", 0.09);
        B.notes.push({ at: now + t * 1000, m: n[0] });
      }
      t += n[1] * spb;
    });
    clearTimeout(B.timer);
    B.timer = setTimeout(function () { self.ask(B); }, t * 1000 + 300);
  },
  ask: function (B) {
    if (!B || B.mode !== "play") return;
    var self = this, q = this.q(B);
    chipPause(false);   // 고르는 동안은 음악이 다시 흐른다
    B.mode = "ask"; B.info = "어느 곡일까요?"; bHud();
    var opts = q.options.slice();
    for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = opts[i]; opts[i] = opts[j]; opts[j] = x; }
    openMenu("어느 곡일까요?", opts.map(function (name) {
      return { label: name, pick: function () { self.answer(B, name === q.answer); } };
    }).concat([
      { label: "다시 듣기", pick: function () { self.listen(B); } },
      { label: "나중에 할게요", pick: function () { endMini(false); } },
    ]));
  },
  answer: function (B, ok) {
    var self = this;
    if (!ok) { bumpSound(); return talk("", ["음… 그 곡은 아니에요.", "다시 들어 볼까요?"], function () { self.listen(B); }); }
    ding();
    if (B.round + 1 < B.opt.questions.length) {
      return talk("", ["맞아요! 하나 더 들려줄게요."], function () { B.round++; self.listen(B); });
    }
    B.mode = "done"; B.info = ""; bHud(); fanfare();
    talk("", B.opt.done || ["다 맞혔어요!"], function () { endMini(true); });
  },
  end: function (B) { clearTimeout(B.timer); chipPause(false); chipSwap(CHIP); },
  draw: function (g, now, B) {
    bRoom(g);
    // 작업실 책상: 화면과 스피커
    g.fillStyle = "#6b4426"; g.fillRect(64, 40, 52, 4); g.fillRect(68, 44, 3, 12); g.fillRect(109, 44, 3, 12);
    g.fillStyle = "#2a2420"; g.fillRect(78, 22, 26, 17); g.fillRect(89, 39, 4, 2);
    g.fillStyle = "#9fd0ff"; g.fillRect(80, 24, 22, 13);
    g.fillStyle = "#2f6fb5"; for (var i = 0; i < 10; i++) { var h = B.mode === "play" && !reduce ? 2 + Math.abs(Math.sin(now / 130 + i * 1.3)) * 8 : 2; g.fillRect(81 + i * 2, 31 - h / 2, 1, h); }
    g.fillStyle = "#3a332c"; g.fillRect(66, 28, 8, 12); g.fillRect(108, 28, 8, 12);
    g.fillStyle = "#8a8072"; g.fillRect(68, 31, 4, 4); g.fillRect(110, 31, 4, 4);
    if (B.opt.look) g.drawImage(personImg(B.opt.look, "down", 0), 0, 0, 16, 16, 20, 30, 32, 32);
    // 들리는 음마다 음표가 떠오른다 (높은 음은 더 위에서)
    g.fillStyle = "#6b4426";
    (B.notes || []).forEach(function (n, k) {
      var age = now - n.at; if (age < 0 || age > 1400) return;
      var x = 56 + (k * 9) % 60, y = 26 - (n.m - 60) * 0.6 - (reduce ? 0 : age / 140);
      g.globalAlpha = Math.max(0, 1 - age / 1400);
      g.fillRect(x, y + 4, 3, 2); g.fillRect(x + 2, y, 1, 5); g.fillRect(x + 3, y, 2, 1);
      g.globalAlpha = 1;
    });
  }
};
