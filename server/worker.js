/*
 * 도트 게임 "함께하기" 서버 (Cloudflare Workers + Durable Objects)
 *
 * 하는 일: 같은 방(room)에 접속한 사람들끼리 캐릭터 위치, 정해진 인사(이모트 번호), 짧은 한마디(40자),
 *          종이비행기 기록(숫자 하나, 3층 방)을 주고받는다. 최고 기록은 지금 접속한 사람들 것만 본다 (저장하지 않음).
 * 하지 않는 일: 이름, 로그인, 저장, 대화 기록. 한마디는 그 순간 접속한 사람에게만 전하고 버린다.
 *
 * 주소: wss://<워커 주소>/room/<방 이름>
 * 게임(game.html)은 config.js 의 game.multi.server 에 이 워커 주소를 적으면 연결한다.
 */
import { DurableObject } from "cloudflare:workers";
import { BAD_WORDS } from "./badwords.js";

const MAX_PEOPLE = 60;          // 한 방 최대 인원
const BURST = 10, PER_SEC = 20; // 위치는 한 번에 10개까지, 그 뒤로는 1초에 20개까지만 받는다
const MIN_EMO_MS = 1000;        // 인사는 1초에 한 번
const MIN_CHAT_MS = 2000;       // 한마디는 2초에 한 번
const MAX_CHAT = 40;            // 한마디 최대 글자 수
const MIN_PLANE_MS = 3000;      // 종이비행기 기록은 3초에 한 번
const MAX_PLANE = 20;           // 게임에서 나올 수 있는 가장 먼 거리(m)
// 거친 말은 가린다 (badwords.js 목록. 완벽하지 않음, 필요하면 그 파일에 더 적기)
const DIRS = ["up", "down", "left", "right"];
const COLOR = /^#[0-9a-fA-F]{6}$/;
const STYLES = ["short", "bob", "long", "tail"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/room\/([A-Za-z0-9_-]{1,32})$/);
    if (!m) return new Response("church-tour room server", { status: 200 });
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket only", { status: 426 });
    // 허용한 사이트에서만 접속 (wrangler.toml 의 ALLOWED_ORIGINS, 쉼표로 여러 개)
    const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    if (allowed.length && !allowed.includes(origin)) return new Response("Forbidden", { status: 403 });
    const stub = env.ROOM.get(env.ROOM.idFromName(m[1]));
    return stub.fetch(request);
  },
};

export class Room extends DurableObject {
  async fetch(request) {
    if (this.ctx.getWebSockets().length >= MAX_PEOPLE) return new Response("Room full", { status: 503 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const me = { id: crypto.randomUUID().slice(0, 8), x: 0, y: 0, dir: "down", look: {}, ready: false, tokens: BURST, at: Date.now(), lastEmo: 0, lastChat: 0 };
    server.serializeAttachment(me);
    // 새로 온 사람에게 지금 있는 사람들을 알려 준다
    const others = this.people().filter((p) => p.ready && p.id !== me.id).map(publicOf);
    // best: 지금 이 방에 있는 사람들의 종이비행기 최고 기록
    const best = this.people().reduce((b, p) => Math.max(b, p.best || 0), 0);
    server.send(JSON.stringify({ t: "hello", id: me.id, others, best }));
    return new Response(null, { status: 101, webSocket: client });
  }

  people() {
    return this.ctx.getWebSockets().map((ws) => ws.deserializeAttachment()).filter(Boolean);
  }

  broadcast(from, msg) {
    const text = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === from) continue;
      try { ws.send(text); } catch (e) {}
    }
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 300) return;
    let m;
    try { m = JSON.parse(raw); } catch (e) { return; }
    const me = ws.deserializeAttachment();
    if (!me) return;
    const now = Date.now();
    if (m.t === "pos") {
      me.tokens = Math.min(BURST, me.tokens + ((now - me.at) / 1000) * PER_SEC); me.at = now;
      if (me.tokens < 1) { ws.serializeAttachment(me); return; }
      me.tokens -= 1;
      const x = m.x | 0, y = m.y | 0;
      if (x < 0 || y < 0 || x > 200 || y > 200) return;
      me.x = x; me.y = y; me.dir = DIRS.includes(m.dir) ? m.dir : "down";
      const look = m.look || {};
      me.look = { hair: COLOR.test(look.hair) ? look.hair : "#2b2b2b", shirt: COLOR.test(look.shirt) ? look.shirt : "#3a6fb5",
        style: STYLES.includes(look.style) ? look.style : "short", skirt: look.skirt === true };
      me.ready = true;
      ws.serializeAttachment(me);
      this.broadcast(ws, { t: "pos", ...publicOf(me) });
    } else if (m.t === "emo") {
      const e = m.e | 0;
      if (e < 0 || e > 9 || now - me.lastEmo < MIN_EMO_MS || !me.ready) return;
      me.lastEmo = now;
      ws.serializeAttachment(me);
      this.broadcast(ws, { t: "emo", id: me.id, e });
    } else if (m.t === "chat") {
      if (!me.ready || now - me.lastChat < MIN_CHAT_MS || typeof m.text !== "string") return;
      const text = cleanChat(m.text);
      if (!text) return;
      me.lastChat = now;
      ws.serializeAttachment(me);
      this.broadcast(ws, { t: "chat", id: me.id, text });
    } else if (m.t === "plane") {
      // 종이비행기를 날린 거리. 숫자만 받고, 게임에서 나올 수 없는 값은 버린다
      const d = m.d | 0;
      if (!me.ready || d < 1 || d > MAX_PLANE || now - (me.lastPlane || 0) < MIN_PLANE_MS) return;
      me.lastPlane = now; me.best = Math.max(me.best || 0, d);
      ws.serializeAttachment(me);
      this.broadcast(ws, { t: "plane", id: me.id, d });
    }
  }

  async webSocketClose(ws, code, reason) {
    this.leave(ws);
    try { ws.close(code, reason); } catch (e) {}
  }

  async webSocketError(ws) {
    this.leave(ws);
  }

  leave(ws) {
    const me = ws.deserializeAttachment();
    if (me && me.ready) this.broadcast(ws, { t: "leave", id: me.id });
  }
}

function cleanChat(raw) {
  let t = Array.from(raw.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim()).slice(0, MAX_CHAT).join("");
  // 띄어쓰기는 지우지 않는다: "2시 발표"가 "시발"로 걸리지 않게. 띄어 쓴 욕은 목록에 따로 있다
  const plain = t.replace(/[.,_\-!?~*^]/g, "").replace(/\s+/g, " ").toLowerCase();
  if (BAD_WORDS.some((w) => plain.includes(w))) return "(바른 말 고운 말 ♡)";
  return t;
}

function publicOf(p) {
  return { id: p.id, x: p.x, y: p.y, dir: p.dir, look: p.look };
}
