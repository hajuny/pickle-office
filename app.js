/* =========================================================
   피클 합동 비서실 · app
   Firebase Realtime Database (asia-southeast1)
   ========================================================= */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getDatabase, ref, onValue, set, update, push, remove,
  onDisconnect, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDHZOR6MpNZ7tVYB35LB43BXB4ohAdtFM0",
  authDomain: "pickle-office-hajun.firebaseapp.com",
  databaseURL: "https://pickle-office-hajun-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pickle-office-hajun",
  storageBucket: "pickle-office-hajun.firebasestorage.app",
  messagingSenderId: "13601438953",
  appId: "1:13601438953:web:2018e2fc9119aa3d7f8478"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const OFFICE = "office";

/* ---------------------------------------------------------
   constants
   --------------------------------------------------------- */
const ROOMS = {
  meeting: { name: "대회의실",   dot: "#C9A274", line: "다 같이 모여 정하는 방" },
  work:    { name: "지휘·작업실", dot: "#8FAE82", line: "지시와 실무가 오가는 방" },
  lounge:  { name: "수다 라운지", dot: "#E0A9A1", line: "커피와 잡담이 있는 방" }
};
const ROOM_IDS = Object.keys(ROOMS);

const SLOTS = {
  meeting: [[40, 60], [62, 50], [52, 32], [33, 76], [80, 72], [56, 68], [45, 44], [70, 34]],
  work:    [[26, 44], [58, 36], [78, 60], [36, 70], [64, 78], [16, 62], [48, 55], [86, 40]],
  lounge:  [[58, 58], [30, 64], [46, 36], [80, 70], [22, 42], [52, 74], [40, 48], [70, 44]]
};

const PALETTE = ["#B39DDB", "#E0A9A1", "#8FAE82", "#E8B86B", "#8FB8CB", "#E7B48A", "#9CC9B4", "#C58C7A"];

/* ---------------------------------------------------------
   animal characters — 20x22 pixel sprites (crisp, colour-keyed)
   o outline · f fur · d fur-deep · w light · p pink · b blush
   e eye · h white · n nose · y beak · t teeth · k black · a collar
   --------------------------------------------------------- */
const SPRITES = {
  rabbit: [
    "....ooo......ooo....",
    "...offfo....offfo...",
    "...ofpfo....ofpfo...",
    "...ofpfo....ofpfo...",
    "...ofpfo....ofpfo...",
    "...ofpfoooooofpfo...",
    "...ofpffffffffpfo...",
    "...offffffffffffo...",
    "...offffffffffffo...",
    "..offffffffffffffo..",
    "..offheeffffeehffo..",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffppffffffo..",
    ".obbfffffppfffffbbo.",
    ".obbfffffttfffffbbo.",
    "..oooffffttffffooo..",
    ".....ooffnnffoo.....",
    "....oooooooooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  cat: [
    "....................",
    "....................",
    "...o...........o....",
    "..ofo.........ofo...",
    "..offo.......offo...",
    ".offffoooooooffffo..",
    ".ofppfffffffffppfo..",
    ".offfffffffffffffo..",
    "..ooffffffffffffo...",
    "..offffffffffffffo..",
    "..offheeffffeehffo..",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffppffffffo..",
    ".obbfffffppfffffbbo.",
    ".obbfffwnwwnwfffbbo.",
    ".ooooffwwnnwwffoooo.",
    ".....oofwwwwfoo.....",
    "....oooooooooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  fox: [
    "....................",
    "....................",
    "...o...........o....",
    "..odo.........odo...",
    "..odfo.......ofdo...",
    ".offfo.ooooooofffo..",
    ".offffoffffffffffo..",
    ".offfffffffffffffo..",
    "..ooffffffffffffoo..",
    ".oddffffffffffffddo.",
    ".oddfheeffffeehfddo.",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffnnffffffo..",
    ".obbffffwnnwffffbbo.",
    ".obbffwwnwwnwwffbbo.",
    "..ooofwwwnnwwwfooo..",
    ".....oowwwwwwoo.....",
    "....ooooowwooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  dog: [
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    ".oooo...oooo...oooo.",
    "oddddoooffffoooddddo",
    "oddddoffffffffoddddo",
    "oddddffffffffffddddo",
    "odddffffffffffffdddo",
    "odddfheeffffeehfdddo",
    "oddffeeeffffeeeffddo",
    "oddffeeeffffeeeffddo",
    "odddfffffnnfffffdddo",
    "odbbffffwnnwffffbbdo",
    "odbbffwwnwwnwwffbbdo",
    ".oooofwwwnnwwwfoooo.",
    ".....owwwwwwwwo.....",
    "....oooowppwoooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  bear: [
    "....................",
    "....................",
    "....................",
    "....ooo......ooo....",
    "...offfo....offfo...",
    "..offfffoooofffffo..",
    "..offffffffffffffo..",
    "..offffffffffffffo..",
    "...offffffffffffo...",
    "..offffffffffffffo..",
    "..offheeffffeehffo..",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffnnffffffo..",
    ".obbffffwnnwffffbbo.",
    ".obbfffwnwwnwfffbbo.",
    "..oooffwwnnwwffooo..",
    ".....oowwwwwwoo.....",
    "....oooooooooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  panda: [
    "....................",
    "....................",
    "...oooo......oooo...",
    "..okkkko....okkkko..",
    ".okkkkkko..okkkkkko.",
    ".okkkkkkooookkkkkko.",
    ".okkkkkffffffkkkkko.",
    "..okkffffffffffkko..",
    "...offffffffffffo...",
    "..offkkkffffkkkffo..",
    "..ofkheekffkeehkfo..",
    "..ofkeeekffkeeekfo..",
    "..ofkeeekffkeeekfo..",
    "..offkkkfnnfkkkffo..",
    ".obbfffffnnfffffbbo.",
    ".obbffffnffnffffbbo.",
    "..oooffffnnffffooo..",
    ".....ooffffffoo.....",
    "....oooooooooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  hamster: [
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "...oooooooooooooo...",
    "..offffffffffffffo..",
    "..offffffffffffffo..",
    "..offffffffffffffo..",
    "..offffffffffffffo..",
    "..offheeffffeehffo..",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffppffffffo..",
    ".obbfffwwppwwfffbbo.",
    ".obbffwwwttwwwffbbo.",
    "..ooofwwwttwwwfooo..",
    ".....oowwnnwwoo.....",
    "....oooooooooooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
  chick: [
    "....................",
    ".........oo.........",
    "........oddo........",
    ".......oddddo.......",
    "........oooo........",
    ".........oo.........",
    "......oooffooo......",
    ".....offffffffo.....",
    "....offffffffffo....",
    "...offffffffffffo...",
    "..offheeffffeehffo..",
    "..offeeeffffeeeffo..",
    "..offeeeffffeeeffo..",
    "..offffffffffffffo..",
    ".obbffffffffffffbbo.",
    ".obbfffffyyfffffbbo.",
    "..ooffffyyyyffffoo..",
    "....ooffffffffoo....",
    "....ooooffffoooo....",
    "...oaaaaaaaaaaaao...",
    "...oaaaaaaaaaaaao...",
    "....oooooooooooo....",
  ],
};

const ANIMALS = {
  rabbit:  { name: "토끼",   emoji: "🐰" },
  cat:     { name: "고양이", emoji: "🐱" },
  fox:     { name: "여우",   emoji: "🦊" },
  dog:     { name: "강아지", emoji: "🐶" },
  bear:    { name: "곰돌이", emoji: "🐻" },
  panda:   { name: "판다",   emoji: "🐼" },
  hamster: { name: "햄스터", emoji: "🐹" },
  chick:   { name: "병아리", emoji: "🐥" }
};
const ANIMAL_KEYS = Object.keys(ANIMALS);

const FUR_HEX = {
  rabbit:  { f: "#F7EEE3", d: "#DFCBB8", w: "#FFFDF7", p: "#F3A8B2", k: "#463A2E" },
  cat:     { f: "#EEB068", d: "#CD8C4A", w: "#FDF0DE", p: "#F0A0A0", k: "#463A2E" },
  fox:     { f: "#EB924C", d: "#92542A", w: "#FDF5E8", p: "#F0A096", k: "#463A2E" },
  dog:     { f: "#CE9E6E", d: "#8C623E", w: "#FAF0E2", p: "#EB9B96", k: "#463A2E" },
  bear:    { f: "#9E7050", d: "#845E40", w: "#E4C7A4", p: "#DE968C", k: "#463A2E" },
  panda:   { f: "#FCFAF6", d: "#DFD8CD", w: "#FFFFFF", p: "#F0AAAA", k: "#3C3632" },
  hamster: { f: "#F2C884", d: "#C69A5C", w: "#FCF6E8", p: "#F0A09E", k: "#463A2E" },
  chick:   { f: "#FAD25C", d: "#DEAC3C", w: "#FFF6D4", p: "#F0A082", k: "#463A2E" }
};
const CHAR_HEX = { o: "#56422F", e: "#36291F", h: "#FFFFFF", b: "#F3B2AE", n: "#4A3628", y: "#F08E36", t: "#E8EEF4" };

// 처음 기본값: 하준 = 여우, 애라 = 토끼
const DEFAULT_ANIMAL = { m_hajun: "fox", m_ara: "rabbit" };

function buildSprites() {
  if (document.getElementById("animal-defs")) return;
  const syms = ANIMAL_KEYS.map((key) => {
    const fur = FUR_HEX[key] || {};
    const groups = new Map();
    SPRITES[key].forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === ".") continue;
        const hex = ch === "a" ? "currentColor" : (CHAR_HEX[ch] || fur[ch] || "#000000");
        if (!groups.has(hex)) groups.set(hex, []);
        groups.get(hex).push(`M${x} ${y}h1v1h-1z`);
      }
    });
    const paths = [...groups].map(([hex, d]) => `<path fill="${hex}" d="${d.join("")}"/>`).join("");
    return `<symbol id="animal-${key}" viewBox="0 0 20 22">${paths}</symbol>`;
  }).join("");
  document.body.insertAdjacentHTML("afterbegin",
    `<svg id="animal-defs" class="sprite-defs" aria-hidden="true" width="0" height="0">${syms}</svg>`);
}

function memberAnimal(m) {
  if (!m) return "rabbit";
  if (m.animal && ANIMALS[m.animal]) return m.animal;
  if (DEFAULT_ANIMAL[m.id]) return DEFAULT_ANIMAL[m.id];
  const s = String(m.id || m.name || "x");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  return ANIMAL_KEYS[h % ANIMAL_KEYS.length];
}

function petSVG(m, cls = "") {
  const key = memberAnimal(m);
  const c = (m && m.color) || "#B39DDB";
  return `<svg class="animal ${cls}" viewBox="0 0 20 22" aria-hidden="true" style="color:${esc(c)}"><use href="#animal-${key}"></use></svg>`;
}

function animalLabel(m) {
  const a = ANIMALS[memberAnimal(m)];
  return a ? a.name : "";
}

const ACT = {
  work:    { key: "work",    label: "작업 중" },
  meeting: { key: "meeting", label: "회의 중" },
  rest:    { key: "rest",    label: "쉬는 중" },
  away:    { key: "away",    label: "자리 비움" }
};

// 상태 배지 아이콘 — 이모지 대신 작은 벡터 픽토그램(어느 기기에서나 동일하게 보임)
const ACT_ICONS = {
  work: `<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1.4" y="2.2" width="9.2" height="6" rx="1.1" fill="#8FAE82" stroke="#56422F" stroke-width="1"/><rect x="2.7" y="3.5" width="6.6" height="3.4" rx=".4" fill="#FFFDF8"/><path d="M4.9 9.6h2.2" stroke="#56422F" stroke-width="1.2" stroke-linecap="round"/><path d="M4.2 8.2h3.6l.8 1.4H3.4z" fill="#8FAE82" stroke="#56422F" stroke-width=".9"/></svg>`,
  meeting: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.6 2.6h8.8a.8.8 0 0 1 .8.8v4.4a.8.8 0 0 1-.8.8H5.4L3 11V8.6H1.6a.8.8 0 0 1-.8-.8V3.4a.8.8 0 0 1 .8-.8z" fill="#B39DDB" stroke="#56422F" stroke-width="1"/><circle cx="3.9" cy="5.6" r=".85" fill="#FFFDF8"/><circle cx="6" cy="5.6" r=".85" fill="#FFFDF8"/><circle cx="8.1" cy="5.6" r=".85" fill="#FFFDF8"/></svg>`,
  rest: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 4.6h6.2v3.6a2.2 2.2 0 0 1-2.2 2.2H4.4a2.2 2.2 0 0 1-2.2-2.2z" fill="#E8B86B" stroke="#56422F" stroke-width="1"/><path d="M8.5 5.5h1.2a1.4 1.4 0 0 1 0 2.8H8.5" fill="none" stroke="#56422F" stroke-width="1"/><path d="M4.1 1.4c-.7.7.7 1.3 0 2M6.2 1.4c-.7.7.7 1.3 0 2" fill="none" stroke="#56422F" stroke-width=".9" stroke-linecap="round"/><path d="M2.6 10.9h5.6" stroke="#56422F" stroke-width="1" stroke-linecap="round"/></svg>`,
  away: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.6 1.6a4.5 4.5 0 1 0 1.6 6.6 5.6 5.6 0 0 1-1.6-6.6z" fill="#C9BCAC" stroke="#56422F" stroke-width="1"/><path d="M9.6 1.6l.42.95.98.42-.98.42-.42.95-.42-.95-.98-.42.98-.42z" fill="#E8B86B"/></svg>`
};

function actBadge(act) {
  return `<span class="act-badge" title="${esc(act.label)}" aria-label="${esc(act.label)}">${ACT_ICONS[act.key]}</span>`;
}

function renderLegend() {
  const host = $("#mapLegend");
  if (!host) return;
  host.innerHTML = Object.values(ACT).map((a) => `<span>${ACT_ICONS[a.key]}${a.label}</span>`).join("");
}

function activityOf(m) {
  if (!m || !isOnline(m)) return ACT.away;
  const st = String(m.status || "");
  if (/회의|미팅|통화|면접/.test(st)) return ACT.meeting;
  if (/☕|휴식|쉬는|수다|점심|커피/.test(st)) return ACT.rest;
  if (/이동|외출|출장|퇴근/.test(st)) return ACT.away;
  const room = m.room || "work";
  if (room === "meeting") return ACT.meeting;
  if (room === "lounge") return ACT.rest;
  return ACT.work;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const LS_ME = "pickleOffice.mid";
const LS_MODE = "pickleOffice.mode";
const LS_MOTION = "pickleOffice.motion";

/* ---------------------------------------------------------
   state
   --------------------------------------------------------- */
const state = {
  data: {},
  me: localStorage.getItem(LS_ME) || null,
  chatRoom: "all",
  calMonth: startOfMonth(new Date()),
  selDate: ymd(new Date()),
  seededTried: false,
  connected: false,
  addJoin: false,
  addAnimal: "rabbit",
  myAnimal: null,
  myColor: null
};

/* ---------------------------------------------------------
   helpers
   --------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const list = (obj) => obj ? Object.entries(obj).map(([id, v]) => ({ id, ...v })) : [];

function ymd(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
function parseYmd(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }

function fmtClock() {
  return new Intl.DateTimeFormat("ko-KR", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date());
}
function fmtTime(ts) {
  if (!ts) return "";
  return new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ts));
}
function fmtDayLabel(s) {
  const d = parseYmd(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`;
}
function fmtShortDate(s) {
  const d = parseYmd(s);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function member(id) { return (id && state.data.members && state.data.members[id]) || null; }
function memberName(id) { const m = member(id); return m ? (m.name || "이름 없음") : "공용"; }
function memberPickle(id) { const m = member(id); return m ? (m.pickle || m.name || "피클") : "공용"; }
function memberColor(id) { const m = member(id); return (m && m.color) || "#C9BCAC"; }
function memberChar(m) { if (!m) return "?"; const c = (m.consonant || "").trim(); return c ? c : (m.name || "?").slice(0, 1); }

function isOnline(m) {
  if (!m || !m.lastSeen) return false;
  return Date.now() - Number(m.lastSeen) < 80000;
}
function onlineCount() {
  return list(state.data.members).filter(isOnline).length;
}
function meMember() { return member(state.me); }

/* ---------------------------------------------------------
   toast
   --------------------------------------------------------- */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
}

/* ---------------------------------------------------------
   seed
   --------------------------------------------------------- */
function seed() {
  const now = Date.now();
  update(ref(db, OFFICE), {
    "meta/seeded": true,
    "meta/createdAt": now,
    "members/m_hajun": {
      name: "황하준", pickle: "앙고", color: "#B39DDB", consonant: "ㅇ", animal: "fox",
      role: "공군본부 · 전력기획", room: "work", status: "📊 일정 조율 중", lastSeen: 0
    },
    "members/m_ara": {
      name: "송애라", pickle: "애라 님 피클", color: "#E0A9A1", consonant: "ㅇ", animal: "rabbit",
      role: "우리 가족 · 살림·일정", room: "lounge", status: "☕ 수다 타임", lastSeen: 0
    },
    "tasks/t1": { title: "11/28 오전 청주 동행 — 시간·차량 확정", who: "m_hajun", done: false, ts: now },
    "tasks/t2": { title: "주말 장보기 목록 공유하기", who: "m_ara", done: false, ts: now - 1000 },
    "tasks/t3": { title: "합동 비서실 첫 화면 점검", who: "share", done: true, ts: now - 2000 },
    "schedule/s1": { date: "2026-11-28", title: "오전 청주 동행", who: "m_ara", ts: now },
    "schedule/s2": { date: "2026-12-01", title: "12월 첫 브리핑 정리", who: "m_hajun", ts: now - 500 },
    "memos/meeting/m1": { text: "회의는 여기서. 안건을 미리 적어 두면 좋아요.", by: "m_hajun", ts: now },
    "memos/work/m1": { text: "급한 일은 여기 붙여 두고 하나씩 지웁시다.", by: "m_ara", ts: now },
    "memos/lounge/m1": { text: "커피는 라운지에서 ☕", by: "m_ara", ts: now },
    "chat/c_seed": { mid: "m_hajun", room: "meeting", text: "합동 비서실 오픈! 방을 눌러 들어와 보세요 🏢", ts: now }
  }).catch(() => {});
}

/* ---------------------------------------------------------
   presence
   --------------------------------------------------------- */
let hbTimer = null;
let hbWho = null;
let lastBeat = 0;

function beat(force = false) {
  const m = meMember();
  if (!m) return;
  const now = Date.now();
  if (!force && now - lastBeat < 12000) return; // throttle: never write in a loop
  lastBeat = now;
  update(ref(db, `${OFFICE}/members/${state.me}`), { lastSeen: serverTimestamp() }).catch(() => {});
}

function startHeartbeat() {
  if (!meMember()) return;
  if (hbTimer && hbWho === state.me) return;   // already running for this member
  stopHeartbeat();
  hbWho = state.me;
  beat(true);
  hbTimer = setInterval(() => beat(), 25000);
}
function stopHeartbeat() {
  if (hbTimer) { clearInterval(hbTimer); hbTimer = null; }
  hbWho = null;
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") beat(true);
});

/* ---------------------------------------------------------
   render: header
   --------------------------------------------------------- */
function renderHeader() {
  $("#roomCount").textContent = ROOM_IDS.length;
  $("#onCount").textContent = onlineCount();
  const total = list(state.data.members).length;
  $("#footMembers").textContent = `${total}명의 비서`;
}

function renderConn() {
  const pill = $("#connPill"), txt = $("#connText");
  const dotEl = pill.querySelector(".dot");
  dotEl.className = "dot " + (state.connected ? "live" : "gray");
  txt.textContent = state.connected ? "실시간 연결됨" : "연결 중…";
}

/* ---------------------------------------------------------
   render: map
   --------------------------------------------------------- */
function renderMap() {
  const members = list(state.data.members);
  ROOM_IDS.forEach((rid) => {
    const host = $(`[data-sprites="${rid}"]`);
    if (!host) return;
    const here = members.filter((m) => (m.room || "work") === rid)
      .sort((a, b) => (isOnline(b) ? 1 : 0) - (isOnline(a) ? 1 : 0) || String(a.name).localeCompare(String(b.name), "ko"));
    host.innerHTML = here.slice(0, SLOTS[rid].length).map((m, i) => {
      const [l, t] = SLOTS[rid][i];
      const on = isOnline(m);
      const act = activityOf(m);
      const bubble = m.status ? `<span class="bubble">${esc(m.status)}</span>` : "";
      return `
        <button class="sprite ${m.id === state.me ? "is-me" : ""}" style="left:${l}%;top:${t}%;animation-delay:-${(i * 0.9 + rid.length * 0.4).toFixed(1)}s" data-mid="${esc(m.id)}" title="${esc(m.name)} · ${esc(animalLabel(m))} · ${esc(act.label)}">
          ${bubble}
          <span class="pet">${petSVG(m)}${on ? '<span class="on-dot"></span>' : ""}${actBadge(act)}</span>
          <span class="sname">${esc(m.pickle || m.name)}</span>
        </button>`;
    }).join("");

    const extra = here.length - SLOTS[rid].length;
    if (extra > 0) host.insertAdjacentHTML("beforeend", `<span class="sprite" style="left:50%;top:90%"><span class="sname">+${extra}</span></span>`);
  });

  // my bar
  const m = meMember();
  if (m) {
    $("#meAvatar").innerHTML = petSVG(m);
    $("#meName").textContent = m.pickle ? `${m.name} · ${m.pickle}` : m.name;
    $("#statusInput").value = m.status || "";
  } else {
    $("#meAvatar").innerHTML = "";
    $("#meName").textContent = "아직 정하지 않음";
  }

  $("#roomChips").innerHTML = ROOM_IDS.map((rid) => {
    const on = m && (m.room || "work") === rid;
    return `<button class="chip ${on ? "is-on" : ""}" data-goroom="${rid}"><i style="background:${ROOMS[rid].dot}"></i>${ROOMS[rid].name}</button>`;
  }).join("");
}

/* ---------------------------------------------------------
   render: chat
   --------------------------------------------------------- */
function renderChat() {
  const roomChips = [{ id: "all", name: "전체" }, ...ROOM_IDS.map((id) => ({ id, name: ROOMS[id].name }))];
  $("#chatRooms").innerHTML = roomChips.map((r) =>
    `<button class="chip ${state.chatRoom === r.id ? "is-on" : ""}" data-chatroom="${r.id}">${r.id === "all" ? "" : `<i style="background:${ROOMS[r.id].dot}"></i>`}${r.name}</button>`
  ).join("");
  $("#chatWhere").textContent = state.chatRoom === "all" ? "모든 방의 대화" : ROOMS[state.chatRoom].name + " 대화";

  const msgs = list(state.data.chat)
    .filter((x) => state.chatRoom === "all" || (x.room || "meeting") === state.chatRoom)
    .sort((a, b) => (a.ts || 0) - (b.ts || 0))
    .slice(-200);

  const box = $("#chatList");
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;

  if (!msgs.length) {
    box.innerHTML = `<p class="empty">아직 대화가 없어요. 첫 메시지를 남겨 보세요.</p>`;
    return;
  }

  box.innerHTML = msgs.map((msg) => {
    const mine = msg.mid === state.me;
    const m = member(msg.mid);
    return `
      <div class="msg ${mine ? "is-mine" : ""}">
        <span class="pet pet-sm">${petSVG(m)}</span>
        <div class="msg-body">
          <div class="msg-meta">
            <b>${esc(m ? (m.pickle || m.name) : "지난 멤버")}</b>
            <span class="room-tag">${esc((ROOMS[msg.room] || ROOMS.meeting).name)}</span>
            <span>${esc(fmtTime(msg.ts))}</span>
          </div>
          <div class="msg-text">${esc(msg.text)}</div>
        </div>
      </div>`;
  }).join("");

  if (atBottom) box.scrollTop = box.scrollHeight;
}

/* ---------------------------------------------------------
   render: dashboard
   --------------------------------------------------------- */
function renderDash() {
  const members = list(state.data.members);
  const tasks = list(state.data.tasks);
  const openTasks = tasks.filter((t) => !t.done).length;
  const today = ymd(new Date());
  const todaysMsgs = list(state.data.chat).filter((x) => x.ts && ymd(new Date(x.ts)) === today).length;
  const upcoming = list(state.data.schedule).filter((n) => n.date >= today).length;

  $("#stats").innerHTML = [
    { k: "방 가동", v: ROOM_IDS.length, u: "개" },
    { k: "지금 접속", v: onlineCount(), u: "명" },
    { k: "오늘 대화", v: todaysMsgs, u: "건" },
    { k: "남은 할 일", v: openTasks, u: "개" }
  ].map((s) => `<div class="stat"><div class="k">${s.k}</div><div class="v">${s.v}<small>${s.u}</small></div></div>`).join("");

  // assignee select
  const sel = $("#taskWho");
  const keep = sel.value;
  sel.innerHTML = `<option value="share">공용</option>` + members.map((m) =>
    `<option value="${esc(m.id)}">${esc(m.pickle || m.name)}</option>`).join("");
  if (keep && Array.from(sel.options).some((o) => o.value === keep)) sel.value = keep;

  const sorted = tasks.sort((a, b) => Number(a.done) - Number(b.done) || (b.ts || 0) - (a.ts || 0));
  $("#taskCount").textContent = `${openTasks}개 남음 · 전체 ${tasks.length}개`;

  $("#taskList").innerHTML = sorted.length ? sorted.map((t) => `
    <li class="${t.done ? "done" : ""}">
      <button class="check" data-toggle="${esc(t.id)}" aria-label="완료 표시">✓</button>
      <div class="task-main">
        <div class="task-title">${esc(t.title)}</div>
        <div class="task-sub">
          <span class="who-pill"><i style="background:${esc(memberColor(t.who))}"></i>${esc(t.who === "share" ? "공용" : memberName(t.who))}</span>
          <span>${esc(fmtTime(t.ts))}</span>
        </div>
      </div>
      <button class="x" data-deltask="${esc(t.id)}" aria-label="삭제">×</button>
    </li>`).join("") : `<p class="empty">할 일이 없어요. 위에서 하나 추가해 보세요.</p>`;

  $("#roomsStatus").innerHTML = ROOM_IDS.map((rid) => {
    const here = members.filter((m) => (m.room || "work") === rid);
    return `
      <div class="room-card">
        <h3><i style="background:${ROOMS[rid].dot}"></i>${ROOMS[rid].name}</h3>
        <div class="who">${here.length ? here.map((m) =>
          `<span class="who-tag"><i style="background:${esc(m.color || "#C9BCAC")}"></i>${esc(m.pickle || m.name)}${isOnline(m) ? " · ON" : ""}</span>`).join("")
          : `<span class="muted">아직 아무도 없어요</span>`}</div>
      </div>`;
  }).join("");

  renderUsage();
}

/* ---------------------------------------------------------
   render: pickle usage
   --------------------------------------------------------- */
const USAGE_METRICS = [
  { k: "chats", label: "대화", goal: 10 },
  { k: "tasks", label: "할 일", goal: 5 },
  { k: "briefings", label: "브리핑", goal: 3 },
  { k: "automations", label: "자동화", goal: 3 }
];

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function usageOf(id) {
  const m = member(id) || {};
  const today = ymd(new Date());
  const chats = list(state.data.chat).filter((x) => x.mid === id && x.ts && ymd(new Date(x.ts)) === today).length;
  const tasks = list(state.data.tasks).filter((t) => t.who === id && t.done).length;
  const plans = list(state.data.schedule).filter((s) => s.who === id && s.ts && ymd(new Date(s.ts)) === today).length;
  const u = m.usage || {};
  const briefings = num(u.briefings);
  const automations = num(u.automations);
  return {
    chats, tasks, plans, briefings, automations,
    total: chats + tasks + briefings + automations,
    note: u.note || "",
    updatedAt: Number(u.updatedAt) || 0
  };
}

function ago(ts) {
  if (!ts) return "";
  const diff = Date.now() - ts;
  if (diff < 60000) return "방금 전";
  const min = Math.round(diff / 60000);
  if (min < 60) return `${min}분 전`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  return `${Math.round(hr / 24)}일 전`;
}

function usageBadge(total) {
  if (total >= 12) return { txt: "🔥 왕성", cls: "hot" };
  if (total >= 5) return { txt: "⚡ 활발", cls: "warm" };
  if (total >= 1) return { txt: "🌱 시작", cls: "calm" };
  return { txt: "🌙 대기", cls: "idle" };
}

function renderUsage() {
  const grid = $("#usageGrid");
  if (!grid) return;
  const members = list(state.data.members);
  const data = members.map((m) => ({ m, u: usageOf(m.id) }));

  grid.innerHTML = data.length ? data.map(({ m, u }) => {
    const badge = usageBadge(u.total);
    const rows = USAGE_METRICS.map((met) => {
      const v = u[met.k];
      const w = v ? Math.min(100, Math.max(8, Math.round((v / met.goal) * 100))) : 0;
      return `<div class="uc-row" title="${met.label} ${v}건 · 하루 기준 ${met.goal}건"><span class="lbl">${met.label}</span><span class="bar ${met.k}"><i style="width:${w}%"></i></span><span class="num">${v}</span></div>`;
    }).join("");
    const foot = u.updatedAt
      ? `🕒 ${esc(memberPickle(m.id))} 기록 · ${ago(u.updatedAt)}${u.note ? " · " + esc(u.note) : ""}`
      : "🕒 아직 기록 없음 · 아래에서 기록할 수 있어요";
    return `
      <div class="usage-card">
        <div class="uc-head">
          <span class="pet">${petSVG(m)}</span>
          <div class="uc-id">
            <b>${esc(m.name)}${m.id === state.me ? ' <span class="tag-me">나</span>' : ""}</b>
            <span>${esc(m.pickle || "")} · ${esc(animalLabel(m))}</span>
          </div>
          <span class="uc-badge ${badge.cls}">${badge.txt}</span>
        </div>
        <div class="uc-total"><b>${u.total}</b><span>함께 한 일 합계</span></div>
        <div class="uc-rows">${rows}</div>
        <div class="uc-foot ${u.updatedAt ? "" : "is-empty"}">${foot}</div>
      </div>`;
  }).join("") : `<p class="empty">멤버가 없어요.</p>`;

  const me = meMember();
  const who = $("#usageWho");
  if (who) who.textContent = me ? `${me.name} · ${me.pickle || "피클"}` : "먼저 참여자를 골라 주세요";
  const briefEl = $("#uBrief"), autoEl = $("#uAuto"), noteEl = $("#uNote");
  if (!briefEl) return;
  const u = (me && me.usage) || {};
  if (me && document.activeElement !== briefEl) briefEl.value = num(u.briefings);
  if (me && document.activeElement !== autoEl) autoEl.value = num(u.automations);
  if (me && document.activeElement !== noteEl) noteEl.value = u.note || "";
}

async function saveUsage(brief, auto, note) {
  if (!meMember()) { openWho(); return false; }
  await update(ref(db, `${OFFICE}/members/${state.me}/usage`), {
    briefings: Math.min(999, num(brief)),
    automations: Math.min(999, num(auto)),
    note: String(note || "").slice(0, 60),
    updatedAt: serverTimestamp()
  });
  return true;
}

/* ---------------------------------------------------------
   render: calendar
   --------------------------------------------------------- */
function renderCal() {
  const mlab = state.calMonth;
  $("#calTitle").textContent = `${mlab.getFullYear()}년 ${mlab.getMonth() + 1}월`;

  const notes = list(state.data.schedule);
  const byDate = {};
  notes.forEach((n) => { if (n.date) (byDate[n.date] = byDate[n.date] || []).push(n); });

  const first = new Date(mlab.getFullYear(), mlab.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const today = ymd(new Date());

  let html = "";
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = ymd(d);
    const out = d.getMonth() !== mlab.getMonth();
    const dow = d.getDay();
    const cnt = (byDate[key] || []).length;
    html += `<button class="day ${out ? "out" : ""} ${dow === 0 ? "sun" : ""} ${dow === 6 ? "sat" : ""} ${key === today ? "is-today" : ""} ${key === state.selDate ? "is-sel" : ""}" data-day="${key}">
      <span>${d.getDate()}</span>
      <span class="dots">${cnt ? `<i></i>`.repeat(Math.min(cnt, 3)) : ""}</span>
    </button>`;
  }
  $("#calGrid").innerHTML = html;

  // selected day list
  const dayNotes = (byDate[state.selDate] || []).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  $("#calDayTitle").textContent = fmtDayLabel(state.selDate);
  $("#calDayCount").textContent = dayNotes.length ? `${dayNotes.length}개` : "";
  $("#calList").innerHTML = dayNotes.length ? dayNotes.map((n) => `
    <li>
      <span class="note-date">${esc(fmtShortDate(n.date))}</span>
      <div class="note-main">
        <div class="note-title">${esc(n.title)}</div>
        <div class="note-sub">${esc(n.who === "share" ? "공용" : memberName(n.who))}</div>
      </div>
      <button class="x" data-delnote="${esc(n.id)}" aria-label="삭제">×</button>
    </li>`).join("") : `<p class="empty">이 날은 비어 있어요.</p>`;

  const up = notes.filter((n) => n.date >= today).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).slice(0, 8);
  $("#calUpcoming").innerHTML = up.length ? up.map((n) => `
    <li>
      <span class="note-date">${esc(fmtShortDate(n.date))}</span>
      <div class="note-main">
        <div class="note-title">${esc(n.title)}</div>
        <div class="note-sub">${esc(fmtDayLabel(n.date).replace(/.*\((.)\)$/, "$1"))}요일 · ${esc(n.who === "share" ? "공용" : memberName(n.who))}</div>
      </div>
    </li>`).join("") : `<p class="empty">다가오는 일정이 없어요.</p>`;
}

/* ---------------------------------------------------------
   render: memos
   --------------------------------------------------------- */
function renderWork() {
  const all = state.data.memos || {};
  $("#memoGrid").innerHTML = ROOM_IDS.map((rid) => {
    const memos = list(all[rid]).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    return `
      <div class="memo-col">
        <h2><i style="background:${ROOMS[rid].dot}"></i>${ROOMS[rid].name}</h2>
        <span class="cnt">${ROOMS[rid].line} · 메모 ${memos.length}개</span>
        <ul class="memo-list">
          ${memos.length ? memos.map((m) => `
            <li class="memo">${esc(m.text)}<span class="by">${esc(memberPickle(m.by))} · ${esc(fmtTime(m.ts))}</span></li>`).join("")
            : `<li class="memo" style="opacity:.6">아직 메모가 없어요.</li>`}
        </ul>
        <form class="memo-form" data-memo="${rid}" autocomplete="off">
          <input maxlength="120" placeholder="${ROOMS[rid].name}에 메모 남기기">
          <button class="primary small" type="submit">붙이기</button>
        </form>
      </div>`;
  }).join("");
}

/* ---------------------------------------------------------
   render: members
   --------------------------------------------------------- */
function renderMembers() {
  const members = list(state.data.members);
  $("#memberGrid").innerHTML = members.length ? members.map((m) => `
    <div class="member">
      <span class="pet pet-md">${petSVG(m)}</span>
      <div class="m-main">
        <div class="m-name">${esc(m.name)} ${m.id === state.me ? '<span class="tag-me">나</span>' : ""} ${isOnline(m) ? '<span class="tag-on">ON</span>' : '<span class="tag-off">OFF</span>'}</div>
        <div class="pickle">${esc(m.pickle || "")}</div>
        <div class="role">${esc(m.role || "")}</div>
        <div class="m-foot">
          <span class="who-tag"><i style="background:${ROOMS[m.room] ? ROOMS[m.room].dot : "#C9BCAC"}"></i>${esc(ROOMS[m.room] ? ROOMS[m.room].name : "이동 중")}</span>
          <span class="who-tag">${esc(animalLabel(m))}</span>
          ${m.status ? `<span class="who-tag">${esc(m.status)}</span>` : ""}
          ${m.id === state.me ? '<button class="chip-mini" data-animalme="1">동물 바꾸기</button>' : ""}
        </div>
      </div>
      ${members.length > 1 ? `<button class="x" data-delmember="${esc(m.id)}" aria-label="멤버 삭제">×</button>` : ""}
    </div>`).join("") : `<p class="empty">아직 멤버가 없어요.</p>`;
}

/* ---------------------------------------------------------
   render all
   --------------------------------------------------------- */
function renderAll() {
  renderHeader();
  renderMap();
  renderChat();
  renderDash();
  renderCal();
  renderWork();
  renderMembers();
}

/* ---------------------------------------------------------
   actions
   --------------------------------------------------------- */
async function setMyRoom(rid) {
  if (!meMember()) return openWho();
  await update(ref(db, `${OFFICE}/members/${state.me}`), { room: rid, lastSeen: serverTimestamp() });
}

async function saveStatus(text) {
  if (!meMember()) return openWho();
  await update(ref(db, `${OFFICE}/members/${state.me}`), { status: text.slice(0, 40), lastSeen: serverTimestamp() });
}

async function addTask(title, who) {
  if (!meMember()) return openWho();
  await push(ref(db, `${OFFICE}/tasks`), { title, who: meMember() ? who : "share", done: false, ts: serverTimestamp() });
}

async function addNote(date, title) {
  if (!meMember()) return openWho();
  await push(ref(db, `${OFFICE}/schedule`), { date, title, who: state.me || "share", ts: serverTimestamp() });
}

async function addMemo(rid, text) {
  if (!meMember()) return openWho();
  await push(ref(db, `${OFFICE}/memos/${rid}`), { text, by: state.me, ts: serverTimestamp() });
}

async function sendChat(text) {
  if (!meMember()) return openWho();
  const m = meMember();
  const room = m.room || "work";
  await push(ref(db, `${OFFICE}/chat`), { mid: state.me, room, text: text.slice(0, 500), ts: serverTimestamp() });
}

/* ---------------------------------------------------------
   identity
   --------------------------------------------------------- */
function chooseMe(mid) {
  state.me = mid;
  localStorage.setItem(LS_ME, mid);
  closeModal($("#whoModal"));
  startHeartbeat();
  renderAll();
  const m = member(mid);
  if (m) toast(`${m.pickle || m.name}(으)로 참여했어요`);
}

function openWho() {
  const members = list(state.data.members);
  $("#whoList").innerHTML = members.length ? members.map((m) => `
    <button class="who-btn" data-pick="${esc(m.id)}">
      <span class="pet pet-sm">${petSVG(m)}</span>
      <span>
        <span class="wname">${esc(m.name)}</span>
        <span class="wpickle">${esc(m.pickle || "")} ${m.role ? "· " + esc(m.role) : ""}</span>
      </span>
    </button>`).join("") : `<p class="empty">등록된 멤버가 없어요. 새로 추가해 주세요.</p>`;
  $("#whoModal").hidden = false;
}

function openAdd(join = false) {
  state.addJoin = join;
  $("#addHint").textContent = join
    ? "초대받으셨네요! 이름·동물만 정하면 바로 합류해요."
    : "이름과 피클 이름, 동물만 정하면 바로 합류해요.";
  $("#addForm").reset();
  $("#fConsonant").value = "ㅇ";
  $("#fRoom").value = "work";
  selectedColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  state.addAnimal = ANIMAL_KEYS[Math.floor(Math.random() * ANIMAL_KEYS.length)];
  renderSwatches();
  renderAnimalGrid(state.addAnimal, selectedColor, "#animalGrid");
  $("#addModal").hidden = false;
  setTimeout(() => $("#fName").focus(), 40);
}

function openAnimal() {
  const m = meMember();
  if (!m) return openWho();
  state.myAnimal = memberAnimal(m);
  state.myColor = m.color || PALETTE[0];
  renderSwatches("#swatchesMine", state.myColor);
  renderAnimalGrid(state.myAnimal, state.myColor, "#animalGridMine");
  $("#animalModal").hidden = false;
}

async function saveAnimal() {
  if (!meMember()) return openWho();
  await update(ref(db, `${OFFICE}/members/${state.me}`), { animal: state.myAnimal, color: state.myColor });
  closeModal($("#animalModal"));
  toast(`${ANIMALS[state.myAnimal].name}로 바꿨어요`);
}

function renderAnimalGrid(sel, color, target) {
  const host = $(target);
  if (!host) return;
  host.innerHTML = ANIMAL_KEYS.map((k) => `
    <button type="button" class="animal-pick ${k === sel ? "is-sel" : ""}" data-animal="${k}" aria-pressed="${k === sel}" title="${esc(ANIMALS[k].name)}">
      <span class="pet">${petSVG({ animal: k, color })}</span>
      <span>${esc(ANIMALS[k].name)}</span>
    </button>`).join("");
}

function closeModal(el) { el.hidden = true; }

let selectedColor = PALETTE[0];
function renderSwatches(target = "#swatches", sel = selectedColor) {
  const host = $(target);
  if (!host) return;
  host.innerHTML = PALETTE.map((c) =>
    `<button type="button" class="sw ${c === sel ? "is-sel" : ""}" style="background:${c}" data-color="${c}" aria-label="${c}"></button>`).join("");
}

async function createMember() {
  const name = $("#fName").value.trim();
  if (!name) return;
  const id = "m_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const payload = {
    name,
    pickle: $("#fPickle").value.trim() || name + " 님 피클",
    consonant: ($("#fConsonant").value.trim() || "ㅇ").slice(0, 1),
    color: selectedColor,
    animal: state.addAnimal,
    role: $("#fRole").value.trim(),
    room: $("#fRoom").value || "work",
    status: $("#fStatus").value.trim(),
    lastSeen: serverTimestamp()
  };
  await set(ref(db, `${OFFICE}/members/${id}`), payload);
  closeModal($("#addModal"));
  if (state.addJoin || !meMember()) chooseMe(id);
  else { toast(`${name} 님을 추가했어요. 그분이 이 링크로 들어오면 그 이름을 고르면 됩니다.`); renderAll(); }
}

/* ---------------------------------------------------------
   invite
   --------------------------------------------------------- */
function inviteUrl() {
  return location.origin + location.pathname + "?invite=1";
}
async function copyInvite() {
  const url = inviteUrl();
  try {
    await navigator.clipboard.writeText(url);
    toast("초대 링크를 복사했어요");
  } catch {
    const input = $("#inviteLink");
    input.value = url;
    input.select();
    document.execCommand("copy");
    toast("초대 링크를 복사했어요");
  }
}

/* ---------------------------------------------------------
   wire up
   --------------------------------------------------------- */
function bind() {
  // tabs
  $("#tabbar").addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (!b) return;
    $$(".tab").forEach((t) => t.classList.toggle("is-active", t === b));
    const v = b.dataset.view;
    $$(".view").forEach((s) => s.classList.toggle("is-active", s.id === "view-" + v));
    if (v === "chat") setTimeout(() => { const l = $("#chatList"); l.scrollTop = l.scrollHeight; }, 30);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // mode + motion
  $("#modeSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    $$("#modeSeg button").forEach((x) => x.classList.toggle("is-on", x === b));
    document.body.classList.toggle("pixel", b.dataset.mode === "pixel");
    localStorage.setItem(LS_MODE, b.dataset.mode);
  });
  $("#motionBtn").addEventListener("click", () => {
    const off = document.body.classList.toggle("no-motion");
    $("#motionBtn").textContent = off ? "움직임 OFF" : "움직임 ON";
    $("#motionBtn").setAttribute("aria-pressed", String(!off));
    localStorage.setItem(LS_MOTION, off ? "off" : "on");
  });

  // zones
  $("#mapStage").addEventListener("click", async (e) => {
    const sp = e.target.closest(".sprite");
    if (sp && sp.dataset.mid) {
      e.stopPropagation();
      const m = member(sp.dataset.mid);
      if (m) toast(`${m.pickle || m.name} · ${m.status || "상태 없음"}`);
      return;
    }
    const z = e.target.closest(".zone");
    if (!z) return;
    const rid = z.dataset.room;
    if (meMember()) {
      await setMyRoom(rid);
      toast(`${ROOMS[rid].name}(으)로 이동했어요`);
    }
    state.chatRoom = rid;
    $("#chatRooms") && renderChat();
    const chatTab = $('.tab[data-view="chat"]');
    chatTab.click();
  });

  // room chips on map
  $("#roomChips").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-goroom]");
    if (!b) return;
    await setMyRoom(b.dataset.goroom);
    toast(`${ROOMS[b.dataset.goroom].name}(으)로 이동했어요`);
  });

  // status
  $("#statusSave").addEventListener("click", async () => {
    const v = $("#statusInput").value.trim();
    if (!v) return toast("지금 하는 일을 적어 주세요");
    await saveStatus(v);
    toast("상태를 올렸어요");
  });
  $("#statusInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#statusSave").click(); }
  });

  // identity
  $("#switchMe").addEventListener("click", openWho);
  $("#whoModal").addEventListener("click", (e) => {
    if (e.target === $("#whoModal")) closeModal($("#whoModal"));
    const p = e.target.closest("[data-pick]");
    if (p) chooseMe(p.dataset.pick);
  });
  $("#whoNew").addEventListener("click", () => { closeModal($("#whoModal")); openAdd(true); });

  // add member
  $("#openAdd").addEventListener("click", () => openAdd(false));
  $("#openAdd2").addEventListener("click", () => openAdd(false));
  $("#addClose").addEventListener("click", () => closeModal($("#addModal")));
  $("#addModal").addEventListener("click", (e) => { if (e.target === $("#addModal")) closeModal($("#addModal")); });
  $("#swatches").addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b) return;
    selectedColor = b.dataset.color;
    renderSwatches();
    renderAnimalGrid(state.addAnimal, selectedColor, "#animalGrid");
  });
  $("#animalGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-animal]");
    if (!b) return;
    state.addAnimal = b.dataset.animal;
    renderAnimalGrid(state.addAnimal, selectedColor, "#animalGrid");
  });

  // my animal character
  $("#editAnimal").addEventListener("click", openAnimal);
  $("#animalClose").addEventListener("click", () => closeModal($("#animalModal")));
  $("#animalModal").addEventListener("click", (e) => { if (e.target === $("#animalModal")) closeModal($("#animalModal")); });
  $("#animalGridMine").addEventListener("click", (e) => {
    const b = e.target.closest("[data-animal]");
    if (!b) return;
    state.myAnimal = b.dataset.animal;
    renderAnimalGrid(state.myAnimal, state.myColor, "#animalGridMine");
  });
  $("#swatchesMine").addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b) return;
    state.myColor = b.dataset.color;
    renderSwatches("#swatchesMine", state.myColor);
    renderAnimalGrid(state.myAnimal, state.myColor, "#animalGridMine");
  });
  $("#animalSave").addEventListener("click", () => saveAnimal().catch(() => toast("바꾸지 못했어요")));

  // usage record
  $("#usageForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const ok = await saveUsage($("#uBrief").value, $("#uAuto").value, $("#uNote").value);
      if (ok) toast("사용량을 기록했어요");
    } catch { toast("기록하지 못했어요"); }
  });
  $("#plusBrief").addEventListener("click", () => { $("#uBrief").value = num($("#uBrief").value) + 1; });
  $("#plusAuto").addEventListener("click", () => { $("#uAuto").value = num($("#uAuto").value) + 1; });
  $("#addForm").addEventListener("submit", (e) => { e.preventDefault(); createMember().catch(() => toast("추가하지 못했어요")); });

  // invite
  $("#copyInvite").addEventListener("click", copyInvite);
  $("#copyInviteTop").addEventListener("click", copyInvite);

  // chat
  $("#chatRooms").addEventListener("click", (e) => {
    const b = e.target.closest("[data-chatroom]");
    if (!b) return;
    state.chatRoom = b.dataset.chatroom;
    renderChat();
  });
  $("#chatForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("#chatInput");
    const v = input.value.trim();
    if (!v) return;
    input.value = "";
    try { await sendChat(v); } catch { toast("보내지 못했어요"); }
  });

  // tasks
  $("#taskForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = $("#taskInput");
    const v = input.value.trim();
    if (!v) return;
    const who = $("#taskWho").value;
    input.value = "";
    try { await addTask(v, who); } catch { toast("추가하지 못했어요"); }
  });
  $("#taskList").addEventListener("click", async (e) => {
    const t = e.target.closest("[data-toggle]");
    if (t) {
      const id = t.dataset.toggle;
      const cur = state.data.tasks && state.data.tasks[id];
      if (cur) await update(ref(db, `${OFFICE}/tasks/${id}`), { done: !cur.done });
      return;
    }
    const d = e.target.closest("[data-deltask]");
    if (d) await remove(ref(db, `${OFFICE}/tasks/${d.dataset.deltask}`));
  });

  // calendar
  $("#calGrid").addEventListener("click", (e) => {
    const d = e.target.closest("[data-day]");
    if (!d) return;
    state.selDate = d.dataset.day;
    $("#calDate").value = state.selDate;
    renderCal();
  });
  $("#calPrev").addEventListener("click", () => { state.calMonth = addMonths(state.calMonth, -1); renderCal(); });
  $("#calNext").addEventListener("click", () => { state.calMonth = addMonths(state.calMonth, 1); renderCal(); });
  $("#calToday").addEventListener("click", () => {
    const now = new Date();
    state.calMonth = startOfMonth(now);
    state.selDate = ymd(now);
    $("#calDate").value = state.selDate;
    renderCal();
  });
  $("#calForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = $("#calNoteInput").value.trim();
    const date = $("#calDate").value || state.selDate;
    if (!title) return;
    $("#calNoteInput").value = "";
    try { await addNote(date, title); state.selDate = date; state.calMonth = startOfMonth(parseYmd(date)); renderCal(); }
    catch { toast("추가하지 못했어요"); }
  });
  $("#calList").addEventListener("click", async (e) => {
    const d = e.target.closest("[data-delnote]");
    if (d) await remove(ref(db, `${OFFICE}/schedule/${d.dataset.delnote}`));
  });

  // memos
  $("#memoGrid").addEventListener("submit", async (e) => {
    const f = e.target.closest("[data-memo]");
    if (!f) return;
    e.preventDefault();
    const input = f.querySelector("input");
    const v = input.value.trim();
    if (!v) return;
    input.value = "";
    try { await addMemo(f.dataset.memo, v); } catch { toast("붙이지 못했어요"); }
  });

  // member delete
  $("#memberGrid").addEventListener("click", async (e) => {
    const a = e.target.closest("[data-animalme]");
    if (a) { openAnimal(); return; }
    const b = e.target.closest("[data-delmember]");
    if (!b) return;
    const id = b.dataset.delmember;
    const m = member(id);
    if (!m) return;
    if (!confirm(`${m.name}(${m.pickle || "피클"}) 님을 명단에서 지울까요?`)) return;
    await remove(ref(db, `${OFFICE}/members/${id}`));
    if (state.me === id) { localStorage.removeItem(LS_ME); state.me = null; stopHeartbeat(); openWho(); }
  });
}

/* ---------------------------------------------------------
   boot
   --------------------------------------------------------- */
function applyPrefs() {
  const mode = localStorage.getItem(LS_MODE);
  if (mode === "pixel") {
    document.body.classList.add("pixel");
    $$("#modeSeg button").forEach((b) => b.classList.toggle("is-on", b.dataset.mode === "pixel"));
  }
  if (localStorage.getItem(LS_MOTION) === "off") {
    document.body.classList.add("no-motion");
    $("#motionBtn").textContent = "움직임 OFF";
    $("#motionBtn").setAttribute("aria-pressed", "false");
  }
}

function tickClock() { $("#clock").textContent = fmtClock(); }

function main() {
  buildSprites();
  renderLegend();
  applyPrefs();
  bind();
  tickClock();
  setInterval(tickClock, 1000);
  $("#inviteLink").value = inviteUrl();
  $("#calDate").value = state.selDate;
  renderSwatches();

  // connection state
  onValue(ref(db, ".info/connected"), (snap) => {
    state.connected = snap.val() === true;
    renderConn();
    if (state.connected && meMember()) {
      onDisconnect(ref(db, `${OFFICE}/members/${state.me}/lastSeen`)).set(1).catch(() => {});
      beat();
    }
  }, () => { state.connected = false; renderConn(); });

  // data
  onValue(ref(db, OFFICE), (snap) => {
    const val = snap.val();
    if (!val || !val.members) {
      if (!state.seededTried) { state.seededTried = true; seed(); }
      return;
    }
    state.data = val;
    renderAll();

    // identity check
    if (!state.me || !state.data.members[state.me]) {
      if (state.me) { localStorage.removeItem(LS_ME); state.me = null; }
      if (!$("#whoModal").hidden || !$("#addModal").hidden) return;
      openWho();
    } else {
      startHeartbeat();
    }
  }, (err) => {
    console.error(err);
    const pill = $("#connPill");
    $("#connText").textContent = "연결 오류";
    pill.querySelector(".dot").className = "dot gray";
  });

  // invite deep link
  const params = new URLSearchParams(location.search);
  if (params.get("invite")) setTimeout(() => { if (!meMember()) openAdd(true); }, 900);
}

main();
