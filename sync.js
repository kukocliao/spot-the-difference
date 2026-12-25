// Firebase 同步層：匿名登入拿 uid，玩家資料以 uid 為 key
// 規則（database.rules.json）靠 uid 限制：玩家只能寫自己的 players / answers，state 與 scores 只有主控端能寫
// 若 firebaseConfig.apiKey 含「貼上」，自動退回本機測試模式（BroadcastChannel，同機多分頁互通）
const ROOM = 'spotdiff-main';
const LOCAL_MODE = firebaseConfig.apiKey.includes('貼上');

let db = null;
let room = null;
let serverOffset = 0;

if (!LOCAL_MODE) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
    room = db.ref('rooms/' + ROOM);
    db.ref('.info/serverTimeOffset').on('value', (s) => { serverOffset = s.val() || 0; });
}

const serverNow = () => Date.now() + serverOffset;
const serverTimestamp = () => (LOCAL_MODE ? serverNow() : firebase.database.ServerValue.TIMESTAMP);

// 匿名登入的 uid 存在瀏覽器裡，重新整理／斷線重進還是同一個人，分數自然沿用
function signIn() {
    if (LOCAL_MODE) {
        let uid = sessionStorage.getItem('spotdiff-local-uid');
        if (!uid) {
            uid = 'local-' + Math.random().toString(36).slice(2, 10);
            sessionStorage.setItem('spotdiff-local-uid', uid);
        }
        return Promise.resolve(uid);
    }
    return firebase.auth().signInAnonymously().then((cred) => cred.user.uid);
}

// 玩家名稱來自資料庫，放進畫面前一律跳脫
function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 濾掉 Firebase key 不允許的 . # $ [ ] /，順便限制長度（對齊規則 1-12 字）
function cleanName(s) {
    return String(s ?? '').replace(/[.#$\[\]\/]/g, '').trim().slice(0, 12);
}

// 本機測試模式簡易狀態匯流排（僅 LOCAL_MODE 使用）
const localBus = LOCAL_MODE ? (() => {
    const bc = new BroadcastChannel('spot-diff-v3-' + ROOM);
    const store = { state: { status: 'idle', round: null, scoredRound: 0 }, players: {}, scores: {}, answers: {} };
    const subs = { state: [], players: [], scores: [], answers: [] };
    const emit = (k) => subs[k].forEach((cb) => cb(store[k]));
    bc.onmessage = (e) => {
        const { kind, key, val } = e.data || {};
        if (kind === 'sync' && key in store) { store[key] = val; emit(key); }
    };
    return {
        get: (k) => store[k],
        set: (k, val) => { store[k] = val; bc.postMessage({ kind: 'sync', key: k, val }); emit(k); },
        on: (k, cb) => { subs[k].push(cb); cb(store[k]); }
    };
})() : null;
