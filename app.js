// 러브랩 — 시작
import { makeBackend } from './backend.js';
import { defaultPage } from './data.js';
import { $, esc, ms, toast, unseal, store, debounce, clone } from './util.js';
import { renderPage, resolveAssets, applyUserCss, startClock, mountMusic, mountEffects, img } from './page.js';
import { mountEditor, publicData } from './editor.js';
import { SITE, INVITE_ONLY } from './config.js';

const be = await makeBackend();
const usePath = !be.demo;
const RESERVED = ['edit', 'login', 'admin', 'api', 'assets', 'css', 'js', 'index', 'settings', 'sidebar', 'customize', 'upgrade', 'downloads'];

const current = () => {
  const h = location.hash.replace(/^#\/?/, '');
  if (h) return decodeURIComponent(h);
  if (!usePath) return '';
  const p = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ''));
  return /\.html?$/.test(p) ? '' : p;
};
const pageUrl = h => usePath ? location.origin + '/' + h : location.href.split('#')[0] + (h ? '#' + h : '');
const go = h => { if (usePath) { history.pushState(null, '', '/' + h); route(); } else location.hash = h || ''; };
addEventListener('hashchange', () => route());
addEventListener('popstate', () => route());
if (be.demo) document.documentElement.classList.add('ll-demo');

let authed = false;

const app = () => $('#app');
function reset() {
  document.getElementById('ll-editor-host')?.remove();
  document.getElementById('bgm')?.remove();
  document.getElementById('usercss') && (document.getElementById('usercss').textContent = '');
  document.body.className = 'site';
  document.documentElement.removeAttribute('style');
  mountMusic(null);
}

async function route() {
  if (!authed) return;
  const r = current().trim();
  reset();
  try {
    if (!r) return home();
    const [first, sub] = r.split('/');
    let h = first.toLowerCase();
    if (!/^[a-z0-9-]{1,20}$/.test(h)) { const t = await be.resolveAlias(first); if (!t) return notFound(); h = t; }
    if (sub === 'info') return view(h, true);
    return view(h);
  } catch (e) { console.error(e); app().innerHTML = `<div class="site-wrap"><p>문제가 생겼어요. 새로고침해 주세요.</p></div>`; }
}

/* ───────── 첫 화면 ───────── */
async function home() {
  document.title = SITE;
  const u = be.user(); let mine = [];
  if (u) { try { mine = await be.myHandles(); } catch { } }
  const link = h => usePath ? '/' + h : '#' + h;
  app().innerHTML = `<main class="hero">
    <div class="hero-in">
      <svg class="heart-track" viewBox="-20 -18 40 36" aria-hidden="true"><path d="M0 14C-11 6-16 0-16-6a8 8 0 0 1 16-2 8 8 0 0 1 16 2C16 0 11 6 0 14Z"/><circle r="1.6"><animateMotion dur="5s" repeatCount="indefinite" path="M0 14C-11 6-16 0-16-6a8 8 0 0 1 16-2 8 8 0 0 1 16 2C16 0 11 6 0 14Z"/></circle></svg>
      <h1>LOVE<b>LAP</b></h1>
      <p>링크 한 장에 내 홈들을 모아요. 음악도 틀고, 꾸미기는 자유 CSS로.</p>
      ${mine.length ? `<div class="mypages">${mine.map(h => `<div class="mp"><b>/${esc(h)}</b><span><a class="sbtn sm" href="${link(h)}" data-go="${esc(h)}">링크</a><a class="sbtn sm" href="${link(h + '/info')}" data-go="${esc(h)}/info">인포</a></span></div>`).join('')}</div>` : ''}
      <div class="hero-btns">
        ${u ? `<button class="sbtn pri" id="mk">${mine.length ? '페이지 하나 더 만들기' : '내 페이지 만들기'}</button><button class="sbtn" id="out">로그아웃</button>`
          : `<button class="sbtn pri" id="in">${ms('login')}Google로 시작하기</button>`}
      </div>
      <div id="extra"></div>
    </div></main>`;
  $('#in') && ($('#in').onclick = () => be.loginGoogle().catch(() => toast('로그인을 못 했어요')));
  $('#out') && ($('#out').onclick = () => be.logout());
  $('#mk') && ($('#mk').onclick = () => claim());
  app().querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
}

async function claim() {
  const box = $('#extra');
  if (INVITE_ONLY && !(await be.isAllowed())) {
    box.innerHTML = `<div class="scard"><b>초대코드를 넣어 주세요</b><p>러브랩은 초대받은 사람만 만들 수 있어요. 받은 코드를 넣으면 이 계정(${esc(be.user()?.email || '')})으로 가입돼요.</p>
      <div class="srow"><input id="code" placeholder="LAP-XXXX-XXXX" autocapitalize="characters" autocomplete="off" maxlength="20" style="text-transform:uppercase;letter-spacing:.06em"><button class="sbtn pri" id="cok">확인</button></div><p class="err" id="cerr"></p></div>`;
    $('#code').focus();
    const go2 = async () => {
      const code = $('#code').value.trim().toUpperCase().replace(/\s+/g, '');
      if (!/^LAP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) { $('#cerr').textContent = '코드 모양을 확인해 주세요 (LAP-XXXX-XXXX)'; return; }
      try { await be.redeem(code); toast('초대코드 확인!'); claim(); }
      catch (e) { $('#cerr').textContent = e.message === 'used' ? '이미 다른 사람이 쓴 코드예요' : e.message === 'nocode' ? '없는 코드예요' : '확인하지 못했어요. 잠시 뒤 다시 해 주세요'; }
    };
    $('#cok').onclick = go2; $('#code').onkeydown = e => { if (e.key === 'Enter') go2(); };
    return;
  }
  box.innerHTML = `<div class="scard"><b>내 주소 정하기</b><p>영문 소문자 · 숫자 · - 로 20자까지</p>
    <div class="srow"><span>${esc(usePath ? location.host + '/' : '#')}</span><input id="h" maxlength="20" autocapitalize="off" autocomplete="off" placeholder="yvanstadel"></div>
    <button class="sbtn pri" id="ok">이 주소로 만들기</button></div>`;
  $('#h').focus();
  $('#ok').onclick = async () => {
    const h = $('#h').value.trim().toLowerCase();
    if (!/^[a-z0-9-]{1,20}$/.test(h)) return toast('영문 소문자 · 숫자 · - 로 20자까지');
    if (RESERVED.includes(h)) return toast('쓸 수 없는 주소예요');
    if (!be.isAdmin() && (await be.reserved()).includes(h)) return toast('예약된 주소라 쓸 수 없어요');
    try {
      if (!(await be.handleFree(h))) return toast('이미 쓰는 주소예요');
      await be.create(h, defaultPage(h)); go(h);
    } catch (e) { console.error(e); toast(/permission/i.test(e.code || e.message) ? '쓸 수 없는 주소예요' : '만들지 못했어요'); }
  };
}

function notFound() {
  document.title = SITE;
  app().innerHTML = `<main class="hero"><div class="hero-in"><h1>404</h1><p>없는 페이지예요.</p><a class="sbtn" href="${usePath ? '/' : '#'}" data-go="">처음으로</a></div></main>`;
  app().querySelector('[data-go]').onclick = e => { e.preventDefault(); go(''); };
}

function gate(kind, h, onPw) {
  const msg = { login: ['로그인한 사람만 볼 수 있어요', 'Google로 로그인'], private: ['비공개 페이지예요', ''], password: ['비밀번호가 걸린 페이지예요', ''] }[kind];
  app().innerHTML = `<main class="hero"><div class="hero-in"><span class="ms big">${kind === 'login' ? 'login' : 'lock'}</span><h2>${msg[0]}</h2>
    ${kind === 'password' ? `<form class="srow" id="pf"><input type="password" id="pw" placeholder="비밀번호" autocomplete="off"><button class="sbtn pri">열기</button></form><p id="pm" class="err"></p>` : ''}
    ${kind === 'login' ? `<button class="sbtn pri" id="in">${msg[1]}</button>` : ''}</div></main>`;
  $('#in') && ($('#in').onclick = () => be.loginGoogle());
  $('#pf') && ($('#pf').onsubmit = async e => { e.preventDefault(); const ok = await onPw($('#pw').value); if (!ok) $('#pm').textContent = '비밀번호가 달라요'; });
}

/* ───────── 인포 (러브인포처럼 HTML 한 장) ───────── */
async function infoView(h, data, owner) {
  const inf = data.info || {};
  if (!inf.on || !inf.url) {
    app().innerHTML = `<main class="hero"><div class="hero-in"><h2>아직 인포가 없어요</h2>${owner ? `<p>링크 페이지의 「편집 → 인포」에서 HTML 파일을 올려 주세요.</p><a class="sbtn pri" href="${usePath ? '/' + h : '#' + h}">링크 페이지로</a>` : ''}</div></main>`;
    return;
  }
  await resolveAssets(data, be);
  const src = img(inf.url);
  document.body.className = 'info-view info-' + (inf.mode === 'phone' ? 'phone' : 'full');
  document.title = inf.title || data.profile?.name || h;
  app().innerHTML = `<div class="iv-wrap" style="--ivbg:${/^#[0-9a-f]{3,8}$/i.test(inf.bg || '') ? inf.bg : '#111'}">
    <iframe class="iv-frame" src="${esc(src)}" title="${esc(inf.title || h)}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads" allow="autoplay; fullscreen; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>
    ${owner ? `<a class="iv-edit" href="${usePath ? '/' + h : '#' + h}">${ms('edit')}편집</a>` : ''}</div>`;
  if (!owner && !store.sget('ll-hiti-' + h)) { store.sset('ll-hiti-' + h, '1'); be.hit(h); }
}

/* ───────── 링크 페이지 ───────── */
async function view(h, info = false) {
  const pub = await be.getPublic(h);
  if (!pub) return notFound();
  if (pub.status === 'moved') {
    app().innerHTML = `<main class="hero"><div class="hero-in"><h2>주소를 옮겼어요</h2><p>새 주소로 이동할게요…</p><a class="sbtn pri" href="${usePath ? '/' + pub.to : '#' + pub.to}">${esc(pub.to)}</a></div></main>`;
    setTimeout(() => go(pub.to), 1500); return;
  }
  const me = be.user();
  const owner = !!me && me.uid === pub.uid;
  let data;
  if (owner) data = await be.getOwner(h);
  else if (pub.status === 'ok') data = pub.data;
  else if (pub.status === 'password') {
    const saved = store.sget('ll-pg-' + h);
    const tryPw = async pw => { try { data = await unseal(pub.sealed, pw); store.sset('ll-pg-' + h, pw); show(); return true; } catch { return false; } };
    if (saved && await tryPw(saved)) return;
    return gate('password', h, tryPw);
  } else return gate(pub.status, h);
  show();

  function show() {
    data = { ...defaultPage(h), ...data };
    data.look = { ...defaultPage(h).look, ...data.look, show: { ...defaultPage(h).look.show, ...(data.look?.show || {}) } };
    data.profile = { ...defaultPage(h).profile, ...data.profile };
    data.music = { ...defaultPage(h).music, ...data.music };
    if (info) return infoView(h, data, owner);
    mount(h, data, owner);
  }
}

async function mount(h, data, owner) {
  app().innerHTML = '<div id="ll-root"></div>';
  const root = $('#ll-root');
  const ctx = { root, handle: h, be, owner, editing: false, active: null };
  await resolveAssets(data, be);
  let music = null;
  const paint = (opt = {}) => {
    ctx.active = renderPage(data, ctx);
    applyUserCss(data.look.css);
    if (opt.music !== false) { music = mountMusic(data.music, { editing: ctx.editing, img, onDrag: (dev, pos) => { if (dev === 'mobile') data.music.dragMobile = pos; else data.music.dragPc = pos; ed?.setData(data); saveNow(); } }); }
    mountEffects(data.look, { img });
    startClock(data.look);
  };
  ctx.rerender = () => paint({ music: false });
  paint();
  if (!owner && !store.sget('ll-hit-' + h)) { store.sset('ll-hit-' + h, '1'); be.hit(h); }
  if (!owner) return;

  // 주인: 편집 창
  const save = async d => {
    if (d.privacy === 'password' && (d.privacyPw || '').length < 8) { await be.save(h, d, { privacy: 'private' }); return; }
    const p = await publicData(d);
    const pub = { privacy: d.privacy };
    if (d.privacy === 'public') pub.data = p;
    if (d.privacy === 'password') pub.sealed = await import('./util.js').then(u => u.seal(p, d.privacyPw));
    await be.save(h, d, pub);
  };
  const saveNow = debounce(() => save(data).catch(e => { console.error(e); toast('저장을 못 했어요'); }), 600);
  const repaint = debounce(async (opt) => { await resolveAssets(data, be); paint(opt); }, 120);
  let ed = null;
  ed = mountEditor({
    be, handle: h, data, pageUrl,
    onOpen(on) { ctx.editing = on; paint(); },
    onChange(d, opt = {}) {
      data = d;
      if (opt.focus != null) ctx.active = opt.focus;
      if (opt.css && !opt.now) { applyUserCss(d.look.css); return; }
      if (opt.music) repaint({}); else repaint({ music: false });
    },
    onSave: d => save(d),
    setVolume: v => music?.setVolume(v),
    onHandleChanged: n => go(n),
    get active() { return ctx.active; }, set active(v) { ctx.active = v; }
  });
}

be.onAuth(() => { authed = true; route(); });
