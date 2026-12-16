// 저장소: 파이어베이스 또는 체험 모드(이 브라우저에만 저장)
import { FIREBASE_CONFIG, ADMIN_EMAILS, USE_STORAGE } from './config.js';
import { uid as rid, defaultPage } from './data.js';
import { todayKey } from './util.js';

const DAY = 86400000;
// 헷갈리는 글자(0 O 1 I L) 뺀 초대코드: LAP-XXXX-XXXX
export function inviteCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint8Array(8));
  const s = [...r].map(x => A[x % A.length]).join(''); return `LAP-${s.slice(0, 4)}-${s.slice(4)}`;
}

/* ───────── 체험 모드 ───────── */
function demo() {
  const K = 'lovelap-demo-v2';
  let db = {}; try { db = JSON.parse(localStorage.getItem(K)) || {}; } catch { }
  for (const k of ['pages', 'owners', 'members', 'users', 'aliases', 'assets', 'stats', 'templates', 'ops', 'allow']) db[k] ??= {};
  db.notice ??= { title: '체험 모드 안내', body: '지금은 체험 모드라 이 브라우저에만 저장돼요. 파이어베이스를 연결하면 진짜 사이트가 돼요.', date: '' };
  const save = () => { try { localStorage.setItem(K, JSON.stringify(db)); } catch { } };
  const U = { uid: 'demo', email: 'demo@lovelap.test', providers: ['google.com'] };
  let user = null; try { if (sessionStorage.getItem(K + '-u')) user = U; } catch { }
  const cbs = []; const emit = () => cbs.forEach(f => f(user));
  const me = () => user;
  return {
    demo: true,
    onAuth(cb) { cbs.push(cb); cb(user); },
    async loginGoogle() { user = U; try { sessionStorage.setItem(K + '-u', '1'); } catch { } emit(); },
    async loginEmail() { return this.loginGoogle(); },
    async linkEmail() { U.providers = [...new Set([...U.providers, 'password'])]; },
    async linkGoogle() { },
    providers: () => user?.providers || [],
    async logout() { user = null; try { sessionStorage.removeItem(K + '-u'); } catch { } emit(); },
    user: me, isAdmin: () => !!user,
    async isAllowed() { return !!user; },
    async getPublic(h) {
      const p = db.pages[h]; if (!p) return null;
      if (p.movedTo) return p.until > Date.now() ? { status: 'moved', to: p.movedTo } : null;
      if (p.privacy === 'private') return user?.uid === p.uid ? { status: 'ok', data: db.owners[h].data, uid: p.uid } : { status: 'private', uid: p.uid };
      if (p.privacy === 'login') return user ? { status: 'ok', data: db.members[h].data, uid: p.uid } : { status: 'login', uid: p.uid };
      if (p.privacy === 'password') return { status: 'password', sealed: p.sealed, uid: p.uid };
      return { status: 'ok', data: p.data, uid: p.uid };
    },
    async resolveAlias(a) { return db.aliases[a]?.handle || null; },
    async myHandle() { return (await this.myHandles())[0] || null; },
    async myHandles() { const u = db.users[user?.uid] || {}; return [...new Set([...(u.handles || []), ...(u.handle ? [u.handle] : [])])].filter(h => db.pages[h] && !db.pages[h].movedTo); },
    async userDoc() { return db.users[user?.uid] || {}; },
    async setUserDoc(patch) { db.users[user.uid] = { ...(db.users[user.uid] || {}), ...patch }; save(); },
    async handleFree(h) { const p = db.pages[h]; return !p || (p.movedTo && p.until < Date.now()); },
    async reserved() { return db.reserved || []; },
    async setReserved(l) { db.reserved = l; save(); },
    async create(h, data) {
      if (!(await this.handleFree(h))) throw new Error('taken');
      db.pages[h] = { uid: user.uid, privacy: 'public', data, updated: Date.now() };
      db.owners[h] = { uid: user.uid, data };
      const u0 = db.users[user.uid] || {}; db.users[user.uid] = { ...u0, handle: u0.handle || h, handles: [...new Set([...(u0.handles || []), ...(u0.handle ? [u0.handle] : []), h])] };
      save();
    },
    async getOwner(h) { return db.owners[h]?.data || null; },
    async save(h, data, pub) {
      db.owners[h] = { uid: user.uid, data };
      db.pages[h] = { uid: user.uid, privacy: pub.privacy, data: pub.data || null, sealed: pub.sealed || null, updated: Date.now() };
      if (pub.privacy === 'login') db.members[h] = { uid: user.uid, data }; else delete db.members[h];
      save();
    },
    async changeHandle(o, n) {
      if (!(await this.handleFree(n))) throw new Error('taken');
      db.pages[n] = { ...db.pages[o] }; db.owners[n] = db.owners[o]; if (db.members[o]) db.members[n] = db.members[o];
      db.pages[o] = { uid: user.uid, movedTo: n, until: Date.now() + 7 * DAY };
      delete db.owners[o]; delete db.members[o];
      for (const a in db.aliases) if (db.aliases[a].handle === o) db.aliases[a].handle = n;
      const u1 = db.users[user.uid] || {}; db.users[user.uid] = { ...u1, handle: n, handles: [...new Set([...(u1.handles || []).filter(x => x !== o), n])], changed: Date.now() };
      save();
    },
    async aliases(h) { return Object.keys(db.aliases).filter(a => db.aliases[a].handle === h); },
    async addAlias(a, h) { if (db.aliases[a] || db.pages[a]) throw new Error('taken'); db.aliases[a] = { handle: h, uid: user.uid }; save(); },
    async delAlias(a) { delete db.aliases[a]; save(); },
    async deletePage(h) {
      delete db.pages[h]; delete db.owners[h]; delete db.members[h];
      for (const a in db.aliases) if (db.aliases[a].handle === h) delete db.aliases[a];
      const u2 = db.users[user.uid] || {}; const hs = (u2.handles || []).filter(x => x !== h); db.users[user.uid] = { ...u2, handles: hs, handle: hs[0] || null }; save();
    },
    storage: false,
    async putImage(dataUrl) { const id = rid() + rid(); db.assets[id] = { uid: user.uid, data: dataUrl }; save(); return 'asset:' + id; },
    async putAudio() { throw new Error('nostorage'); },
    async putHtml(file) { const r = new FileReader(); const data = await new Promise(res => { r.onload = () => res(r.result); r.readAsDataURL(new Blob([file], { type: 'text/html;charset=utf-8' })); }); const id = rid() + rid(); db.assets[id] = { uid: user.uid, data }; try { localStorage.setItem(K, JSON.stringify(db)); } catch { } return 'asset:' + id; },
    async getAsset(id) { return db.assets[id]?.data || ''; },
    async hit(h) { const d = todayKey(); const s = (db.stats[h] ??= {}); (s[d] ??= {}).views = (s[d].views || 0) + 1; save(); },
    async click(h, id) { const d = todayKey(); const s = (db.stats[h] ??= {}); (s[d] ??= {})['c_' + id] = (s[d]['c_' + id] || 0) + 1; save(); },
    async stats(h) { return Object.entries(db.stats[h] || {}).map(([d, v]) => ({ d, ...v })); },
    async templates() { return Object.entries(db.templates).map(([id, t]) => ({ id, ...t })).sort((a, b) => b.at - a.at); },
    async addTemplate(t) { db.templates[rid()] = { ...t, uid: user.uid, at: Date.now() }; save(); },
    async delTemplate(id) { delete db.templates[id]; save(); },
    async sendOp(o) { db.ops[rid()] = { ...o, uid: user.uid, email: user.email, at: Date.now() }; save(); },
    async myOps() { return Object.entries(db.ops).filter(([, o]) => o.uid === user?.uid).map(([id, o]) => ({ id, ...o })).sort((a, b) => b.at - a.at); },
    async allOps() { return Object.entries(db.ops).map(([id, o]) => ({ id, ...o })).sort((a, b) => b.at - a.at); },
    async replyOp(id, text) { db.ops[id].reply = text; db.ops[id].replyAt = Date.now(); save(); },
    async delOp(id) { delete db.ops[id]; save(); },
    async notice() { return db.notice; },
    async setNotice(n) { db.notice = n; save(); },
    async listAllow() { return Object.keys(db.allow); },
    async addAllow(e) { db.allow[e.toLowerCase()] = 1; save(); },
    async delAllow(e) { delete db.allow[e]; save(); },
    async makeInvite() { const code = inviteCode(); (db.invites ??= {})[code] = { by: user.uid, at: Date.now(), usedBy: null, usedEmail: null }; save(); return code; },
    async listInvites() { return Object.entries(db.invites || {}).map(([code, v]) => ({ code, ...v })).sort((a, b) => b.at - a.at); },
    async delInvite(c) { delete db.invites[c]; save(); },
    async redeem(code) { const c = (db.invites || {})[code]; if (!c) throw new Error('nocode'); if (c.usedBy && c.usedBy !== user.uid) throw new Error('used'); c.usedBy = user.uid; c.usedEmail = user.email; db.allow[user.email.toLowerCase()] = 1; save(); }
  };
}

/* ───────── 파이어베이스 ───────── */
async function firebase(cfg) {
  const B = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const { initializeApp } = await import(B + 'firebase-app.js');
  const A = await import(B + 'firebase-auth.js');
  const F = await import(B + 'firebase-firestore.js');
  const app = initializeApp(cfg), auth = A.getAuth(app), db = F.getFirestore(app);
  let S = null, st = null;
  if (USE_STORAGE) { S = await import(B + 'firebase-storage.js'); st = S.getStorage(app); }
  const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, orderBy, limit, writeBatch, serverTimestamp, increment, Timestamp } = F;
  const D = (...p) => doc(db, ...p);
  const ms = x => x?.toMillis ? x.toMillis() : (x || 0);
  const me = () => auth.currentUser;
  const admin = () => !!me()?.email && ADMIN_EMAILS.includes(me().email.toLowerCase());
  const list = async q => (await getDocs(q)).docs.map(d => ({ id: d.id, ...d.data(), at: ms(d.data().at), replyAt: ms(d.data().replyAt) }));
  return {
    demo: false,
    onAuth(cb) { A.onAuthStateChanged(auth, cb); },
    loginGoogle: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    loginEmail: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    linkEmail: (e, p) => A.linkWithCredential(me(), A.EmailAuthProvider.credential(e, p)),
    linkGoogle: () => A.linkWithPopup(me(), new A.GoogleAuthProvider()),
    providers: () => (me()?.providerData || []).map(p => p.providerId),
    logout: () => A.signOut(auth),
    user: me, isAdmin: admin,
    async isAllowed() {
      if (!me()) return false; if (admin()) return true;
      try { return (await getDoc(D('allow', me().email.toLowerCase()))).exists(); } catch { return false; }
    },
    async getPublic(h) {
      const s = await getDoc(D('pages', h)); if (!s.exists()) return null;
      const p = s.data();
      if (p.movedTo) return ms(p.until) > Date.now() ? { status: 'moved', to: p.movedTo } : null;
      if (p.privacy === 'private') {
        if (me()?.uid === p.uid) return { status: 'ok', data: (await getDoc(D('owners', h))).data().data, uid: p.uid };
        return { status: 'private', uid: p.uid };
      }
      if (p.privacy === 'login') {
        if (!me()) return { status: 'login', uid: p.uid };
        return { status: 'ok', data: (await getDoc(D('members', h))).data().data, uid: p.uid };
      }
      if (p.privacy === 'password') return { status: 'password', sealed: p.sealed, uid: p.uid };
      return { status: 'ok', data: p.data, uid: p.uid };
    },
    async resolveAlias(a) { const s = await getDoc(D('aliases', a)); return s.exists() ? s.data().handle : null; },
    async myHandle() { return (await this.myHandles())[0] || null; },
    async myHandles() { const s = await getDoc(D('users', me().uid)); if (!s.exists()) return []; const u = s.data(); return [...new Set([...(u.handles || []), ...(u.handle ? [u.handle] : [])])]; },
    async userDoc() { const s = await getDoc(D('users', me().uid)); return s.exists() ? s.data() : {}; },
    setUserDoc: patch => setDoc(D('users', me().uid), patch, { merge: true }),
    async reserved() { const s = await getDoc(D('config', 'reserved')).catch(() => null); return s?.exists() ? (s.data().list || []) : []; },
    setReserved: l => setDoc(D('config', 'reserved'), { list: l }),
    async handleFree(h) {
      const s = await getDoc(D('pages', h)); if (!s.exists()) return !(await getDoc(D('aliases', h))).exists();
      const p = s.data(); return !!(p.movedTo && ms(p.until) < Date.now());
    },
    async create(h, data) {
      const u = me(), b = writeBatch(db);
      b.set(D('pages', h), { uid: u.uid, privacy: 'public', data, sealed: null, updated: serverTimestamp() });
      b.set(D('owners', h), { uid: u.uid, data });
      const us = await getDoc(D('users', u.uid)); const u0 = us.exists() ? us.data() : {};
      b.set(D('users', u.uid), { handle: u0.handle || h, handles: [...new Set([...(u0.handles || []), ...(u0.handle ? [u0.handle] : []), h])] }, { merge: true });
      await b.commit();
    },
    async getOwner(h) { const s = await getDoc(D('owners', h)); return s.exists() ? s.data().data : null; },
    async save(h, data, pub) {
      const u = me(), b = writeBatch(db);
      b.set(D('owners', h), { uid: u.uid, data });
      b.set(D('pages', h), { uid: u.uid, privacy: pub.privacy, data: pub.data || null, sealed: pub.sealed || null, updated: serverTimestamp() });
      if (pub.privacy === 'login') b.set(D('members', h), { uid: u.uid, data }); else b.delete(D('members', h));
      await b.commit();
    },
    async changeHandle(o, n) {
      const u = me();
      const [pg, ow, mb] = await Promise.all([getDoc(D('pages', o)), getDoc(D('owners', o)), getDoc(D('members', o))]);
      const al = await list(query(collection(db, 'aliases'), where('uid', '==', u.uid)));
      const b = writeBatch(db);
      b.set(D('pages', n), { ...pg.data(), updated: serverTimestamp() });
      b.set(D('owners', n), ow.data());
      if (mb.exists()) b.set(D('members', n), mb.data());
      b.set(D('pages', o), { uid: u.uid, movedTo: n, until: Timestamp.fromMillis(Date.now() + 7 * DAY) });
      b.delete(D('owners', o)); b.delete(D('members', o));
      for (const a of al) if (a.handle === o) b.update(D('aliases', a.id), { handle: n });
      const us = await getDoc(D('users', u.uid)); const u1 = us.exists() ? us.data() : {};
      b.set(D('users', u.uid), { handle: n, handles: [...new Set([...(u1.handles || []), ...(u1.handle ? [u1.handle] : [])].filter(x => x !== o).concat(n))], changed: serverTimestamp() }, { merge: true });
      await b.commit();
    },
    async aliases(h) { return (await list(query(collection(db, 'aliases'), where('uid', '==', me().uid)))).filter(a => a.handle === h).map(a => a.id); },
    async addAlias(a, h) { if ((await getDoc(D('aliases', a))).exists() || (await getDoc(D('pages', a))).exists()) throw new Error('taken'); await setDoc(D('aliases', a), { handle: h, uid: me().uid }); },
    delAlias: a => deleteDoc(D('aliases', a)),
    async deletePage(h) {
      const u = me(); const al = await this.aliases(h); const b = writeBatch(db);
      b.delete(D('pages', h)); b.delete(D('owners', h)); b.delete(D('members', h));
      for (const a of al) b.delete(D('aliases', a));
      const us = await getDoc(D('users', u.uid)); const u2 = us.exists() ? us.data() : {}; const hs = [...new Set([...(u2.handles || []), ...(u2.handle ? [u2.handle] : [])])].filter(x => x !== h);
      b.set(D('users', u.uid), { handles: hs, handle: hs[0] || null }, { merge: true });
      await b.commit();
    },
    storage: !!st,
    async putImage(dataUrl) {
      if (st) {
        const r = S.ref(st, `u/${me().uid}/${rid()}${rid()}.webp`);
        await S.uploadString(r, dataUrl, 'data_url'); return S.getDownloadURL(r);
      }
      const id = rid() + rid(); await setDoc(D('assets', id), { uid: me().uid, data: dataUrl }); return 'asset:' + id;
    },
    async putHtml(file) {
      if (!st) throw new Error('nostorage');
      const r = S.ref(st, `u/${me().uid}/info-${rid()}${rid()}.html`);
      await S.uploadBytes(r, file, { contentType: 'text/html; charset=utf-8' }); return S.getDownloadURL(r);
    },
    async putAudio(file) {
      if (!st) throw new Error('nostorage');
      const r = S.ref(st, `u/${me().uid}/a-${rid()}${rid()}-${file.name.replace(/[^\w.]/g, '')}`);
      await S.uploadBytes(r, file, { contentType: file.type }); return S.getDownloadURL(r);
    },
    async getAsset(id) { const s = await getDoc(D('assets', id)); return s.exists() ? s.data().data : ''; },
    hit: h => setDoc(D('stats', h, 'days', todayKey()), { views: increment(1) }, { merge: true }).catch(() => { }),
    click: (h, id) => setDoc(D('stats', h, 'days', todayKey()), { ['c_' + id]: increment(1) }, { merge: true }).catch(() => { }),
    async stats(h) { return (await getDocs(query(collection(db, 'stats', h, 'days'), orderBy('__name__', 'desc'), limit(90)))).docs.map(d => ({ d: d.id, ...d.data() })); },
    templates: () => list(query(collection(db, 'templates'), orderBy('at', 'desc'), limit(200))),
    addTemplate: t => setDoc(D('templates', rid() + rid()), { ...t, uid: me().uid, at: serverTimestamp() }),
    delTemplate: id => deleteDoc(D('templates', id)),
    sendOp: o => setDoc(D('ops', rid() + rid()), { ...o, uid: me().uid, email: me().email || '', at: serverTimestamp() }),
    myOps: () => list(query(collection(db, 'ops'), where('uid', '==', me().uid), limit(50))).then(a => a.sort((x, y) => y.at - x.at)),
    allOps: () => list(query(collection(db, 'ops'), orderBy('at', 'desc'), limit(200))),
    replyOp: (id, text) => updateDoc(D('ops', id), { reply: text, replyAt: serverTimestamp() }),
    delOp: id => deleteDoc(D('ops', id)),
    async notice() { const s = await getDoc(D('config', 'notice')); return s.exists() ? s.data() : null; },
    setNotice: n => setDoc(D('config', 'notice'), n),
    async listAllow() { return (await getDocs(collection(db, 'allow'))).docs.map(d => d.id); },
    addAllow: e => setDoc(D('allow', e.toLowerCase()), { at: serverTimestamp() }),
    delAllow: e => deleteDoc(D('allow', e)),
    async makeInvite() { const code = inviteCode(); await setDoc(D('invites', code), { by: me().uid, at: serverTimestamp(), usedBy: null, usedEmail: null }); return code; },
    listInvites: () => list(query(collection(db, 'invites'), orderBy('at', 'desc'), limit(100))).then(a => a.map(x => ({ ...x, code: x.id }))),
    delInvite: c => deleteDoc(D('invites', c)),
    async redeem(code) {
      const u = me(); const s = await getDoc(D('invites', code));
      if (!s.exists()) throw new Error('nocode');
      const v = s.data(); if (v.usedBy && v.usedBy !== u.uid) throw new Error('used');
      const em = (u.email || '').toLowerCase(); const b = writeBatch(db);
      if (!v.usedBy) b.update(D('invites', code), { usedBy: u.uid, usedEmail: em, usedAt: serverTimestamp() });
      b.set(D('allow', em), { at: serverTimestamp(), code });
      await b.commit();
    }
  };
}

export async function makeBackend() {
  if (!FIREBASE_CONFIG) return demo();
  try { return await firebase(FIREBASE_CONFIG); }
  catch (e) { console.error(e); return demo(); }
}

export { defaultPage };
