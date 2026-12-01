// 예임 GO · 기본: 설정(config.js 의 game), 자주 쓰는 값
// game.html 이 game/ 의 파일을 차례로 불러옵니다. 파일끼리는 전역 변수와 함수로 이어집니다
"use strict";

var T = window.TOUR, G = T && T.game;
var $ = function (id) { return document.getElementById(id); };
// game 설정이 없으면 안내만 보여 주고 멈춘다 (뒤 파일들은 G 가 없어 바로 멈춤)
if (!G) { document.body.textContent = "config.js 에 game 설정이 없습니다. README 의 '도트 게임 모드'를 참고해 주세요."; throw new Error("config.js: game 없음"); }
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var TS = 16;
var DX = { up: 0, down: 0, left: -1, right: 1 }, DY = { up: -1, down: 1, left: 0, right: 0 };
var BACK = { up: "down", down: "up", left: "right", right: "left" };
