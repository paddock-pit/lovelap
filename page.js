// 방문자에게 보이는 링크 페이지
// 러브링크와 같은 뼈대(class 이름)라서, 쓰던 자유 CSS가 그대로 먹어요.
import { esc, ms, host, safeUrl, okColor, unseal, store, toast, healImages } from './util.js';
import { SNS_SVG, SNS_COLORS, fontHref, CURSOR_GLYPH } from './data.js';
import { SITE_HOST } from './config.js';
import { mountMusic } from './music.js';
import { mountEffects, crackSvg } from './effects.js';

const NEXT = { chevron_left: 'chevron_right', arrow_back: 'arrow_forward', arrow_back_ios_new: 'arrow_forward_ios', keyboard_double_arrow_left: 'keyboard_double_arrow_right', west: 'east' };

/* 사진 주소 'asset:…' 를 실제 그림으로 바꿔 둬요 */
const assetCache = new Map();
export async function resolveAssets(data, be) {
  const ids = new Set();
  JSON.stringify(data).replace(/asset:([a-z0-9]+)/g, (_, id) => ids.add(id));
  await Promise.all([...ids].filter(id => !assetCache.has(id)).map(async id => { try { assetCache.set(id, await be.getAsset(id)); } catch { assetCache.set(id, ''); } }));
}
export const img = s => (s || '').startsWith('asset:') ? (assetCache.get(s.slice(6)) || '') : (s || '');
export const cacheAsset = (ref, dataUrl) => { if (ref.startsWith('asset:')) assetCache.set(ref.slice(6), dataUrl); };

/* 링크 순서: 처음 카드 고정 → 아니면 한가운데 */
export function startIndex(d) {
  const L = d.links; if (!L.length) return 0;
  const p = L.findIndex(l => l.id === d.pinFirst);
  return p >= 0 ? p : Math.floor((L.length - 1) / 2);
}

function isNight(look) {
  if (look.dayNight === 'off') return false;
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  const [from, to] = look.dayNight === 'sun' ? [18.5, 6.5] : [+look.nightFrom || 19, +look.nightTo || 6];
  return from > to ? (h >= from || h < to) : (h >= from && h < to);
}

function toneOf(look) {
  if (look.tone === 'light' || look.tone === 'dark') return look.tone;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/* ───────── 프로필 카드 ───────── */
function avatar(p, look) {
  const ph = img(p.photo);
  return `<div class="pav ring-${look.ring} shape-${look.shape}">${ph ? `<img src="${esc(ph)}" alt="">` : ms(p.icon || 'sentiment_satisfied')}</div>`;
}
function bubble(p) {
  if (!p.bubble) return '';
  return `<div class="pbub bub-${p.bubbleStyle} bpos-${p.bubblePos}">${esc(p.bubble.slice(0, 40))}</div>`;
}
function extra(p) {
  const parts = [];
  if (p.pin) parts.push(`<div class="ppin">${ms('push_pin')}<span>${esc(p.pin.slice(0, 80))}</span></div>`);
  if (p.info?.length) parts.push(`<dl class="pinfo">${p.info.slice(0, 8).map(i => `<div><dt>${esc(i.k)}</dt><dd>${esc(i.v)}</dd></div>`).join('')}</dl>`);
  if (p.free?.length) parts.push(`<div class="pfree">${p.free.slice(0, 6).map(f => `<section><h4>${esc(f.h)}</h4><p>${esc(f.b)}</p></section>`).join('')}</div>`);
  if (!parts.length) return '';
  const body = parts.join('');
  if (p.extraMode === 'open') return `<div class="pextra ex-open">${body}</div>`;
  if (p.extraMode === 'flip') return `<button class="pflip-btn" type="button" data-flip>${ms('cached')}<span>뒤집기</span></button><div class="pextra ex-flip pback">${body}</div>`;
  return `<details class="pextra ex-fold"><summary>${ms('expand_more')}<span>더 보기</span></summary>${body}</details>`;
}
function stats(p) {
  const s = (p.stats || []).filter(x => x.v || x.l);
  return s.length ? `<div class="pstats">${s.map(x => `<div><b>${esc(x.v)}</b><small>${esc(x.l)}</small></div>`).join('')}</div>` : '';
}
function profileCard(d, h) {
  const p = d.profile, look = d.look, t = look.pcard;
  const head = img(p.header);
  const tags = String(p.tags || '').split(',').map(s => s.trim()).filter(Boolean);
  const tagHtml = tags.length ? `<div class="ptags">${tags.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '';
  const handle = p.handleText || (h ? '@' + h : '');
  const name = esc(p.name || h);
  const logo = img(p.logo);
  const logoHtml = logo ? `<img class="plogo" src="${esc(logo)}" alt="">` : (p.logoIcon ? ms(p.logoIcon, 'plogo') : '');
  let inner = '';
  if (t === 'window') {
    inner = `<div class="pwin-bar"><span>${esc(handle || name)}</span><i></i><i></i><i></i></div>
      ${head ? `<div class="phead" style="background-image:url('${esc(head)}')"></div>` : ''}
      <div class="ptop">${avatar(p, look)}<span class="phandle">${esc(handle)}</span></div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>${tagHtml}${extra(p)}`;
  } else if (t === 'student' || t === 'pass') {
    inner = `<div class="pid-band">${logoHtml}<b>${esc(p.brand || (t === 'student' ? 'STUDENT ID' : 'ACCESS PASS'))}</b></div>
      <div class="pid-body">${avatar(p, look)}<div class="pid-txt">
        <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>
        <span class="phandle">${esc(handle)}</span>
        ${p.info?.length ? `<dl class="pinfo">${p.info.slice(0, 8).map(i => `<div><dt>${esc(i.k)}</dt><dd>${esc(i.v)}</dd></div>`).join('')}</dl>` : ''}
      </div></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>
      <div class="pid-foot"><span>${esc(p.cardNo || 'NO.' + String(h || '').length.toString().padStart(4, '0'))}</span><span class="pid-code"></span></div>
      ${extra({ ...p, info: [] })}`;
  } else if (t === 'insta') {
    inner = `${head ? `<div class="phead" style="background-image:url('${esc(head)}')"></div>` : ''}
      <div class="ptop">${avatar(p, look)}${stats(p)}</div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b><span class="phandle">${esc(handle)}</span></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>${tagHtml}${extra(p)}`;
  } else if (t === 'photo') {
    inner = `<div class="pphoto" style="${head ? `background-image:url('${esc(head)}')` : ''}"></div>
      <div class="pphoto-txt"><div class="ptop"><span class="phandle">${esc(handle)}</span></div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>${tagHtml}</div>${extra(p)}`;
  } else if (t === 'bigname') {
    inner = `<div class="ptop"><span class="phandle">${esc(handle)}</span>${avatar(p, look)}</div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>${tagHtml}${extra(p)}`;
  } else if (t === 'mini') {
    inner = `<div class="ptop">${avatar(p, look)}<span class="phandle">${esc(handle)}</span></div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>${bubble(p)}<p class="pbio">${esc(p.bio)}</p>`;
  } else {
    // glass · none
    inner = `${head ? `<div class="phead" style="background-image:url('${esc(head)}')"></div>` : ''}
      <div class="ptop"><span class="phandle">${esc(handle)}</span>${avatar(p, look)}</div>
      <h1 class="pname">${name}</h1><i class="pline"></i><div class="pbot"><b class="prole">${esc(p.role)}</b></div>
      ${bubble(p)}<p class="pbio">${esc(p.bio)}</p>${tagHtml}${extra(p)}`;
  }
  return `<div class="pcard p-${t}${look.tilt !== 'none' ? ' tilt tilt-' + look.tilt : ''}">${inner}</div>`;
}

/* ───────── 링크 ───────── */
function visual(l) {
  const ph = img(l.img);
  if (ph) return `<img src="${esc(ph)}" alt="" style="object-position:${+l.x || 50}% ${+l.y || 50}%;transform:scale(${+l.zoom || 1})">`;
  return ms(l.lock ? 'lock' : (l.icon || 'link'), 'vis-ic');
}
const lTitle = l => l.lock?.hideName ? 'LOCKED' : l.title;
const lHost = l => l.hideHost || l.lock ? '' : host(l.url);
const lHref = l => l.lock ? '#' : (safeUrl(l.url) || '#');

function card(l, i, active, skin) {
  return `<a class="card${skin === 'cyber' ? ' cy' : ''}${i === active ? ' is-active' : ''}${l.lock ? ' locked' : ''}" href="${esc(lHref(l))}" target="_blank" rel="noopener" data-i="${i}" style="--cc:${esc(okColor(l.color, 'var(--neon)'))}">
    ${skin === 'cyber' ? '<span class="hud-line"></span><span class="hud-line b"></span>' : ''}
    <div class="visual">${visual(l)}</div>
    <div class="meta"><div class="text"><p class="title">${esc(lTitle(l))}</p><p class="desc">${esc(l.desc)}</p></div><span class="cy-btn">${l.lock ? ms('lock') : 'Open'}</span></div>
  </a>`;
}

function rowHtml(l, i, extraCls = '') {
  return `<a class="lb-row ${extraCls}${l.lock ? ' lk' : ''}" href="${esc(lHref(l))}" target="_blank" rel="noopener" data-i="${i}" style="--cc:${esc(okColor(l.color, 'var(--neon)'))}">
    <span class="lb-ic">${img(l.img) ? `<img src="${esc(img(l.img))}" alt="" style="object-position:${+l.x || 50}% ${+l.y || 50}%">` : ms(l.lock ? 'lock' : (l.icon || 'link'))}</span>
    <span class="lb-t"><b>${esc(lTitle(l))}</b>${l.desc ? `<em>${esc(l.desc)}</em>` : ''}${lHost(l) ? `<small>${esc(lHost(l))}</small>` : ''}</span>
    ${ms(l.lock ? 'lock' : 'arrow_outward', 'lb-go')}</a>`;
}

function groups(d) {
  const out = [{ id: null, name: '', links: [] }];
  const map = new Map(d.blocks.map(b => { const g = { id: b.id, name: b.name, links: [] }; out.push(g); return [b.id, g]; }));
  d.links.forEach((l, i) => (map.get(l.block) || out[0]).links.push([l, i]));
  return out.filter(g => g.links.length || g.id);
}

function onePage(d, h) {
  const look = d.look, btn = look.btn, now = new Date();
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][now.getDay()]}`;
  const nm = esc(d.profile.name || h), hd = esc(d.profile.handleText || '@' + h);
  let head = '', foot = '';
  if (btn === 'receipt' || btn === 'ticket' || btn === 'badge') {
    const no = 'NO.' + String(Math.abs([...h].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 9000 + 1000);
    if (btn === 'ticket') {
      head = `<div class="lbx-hd tk"><b class="lbx-nm">${nm}</b><span class="lbx-sub">BOARDING PASS</span>
        <span class="lbx-meta"><i>${date}</i></span>
        <span class="lbx-rt"><u>${nm.slice(0, 3).toUpperCase() || 'LOV'}</u>${ms('flight')}<u>LAP</u></span>
        <span class="lbx-inf"><span><small>PASSENGER</small>${nm}</span><span><small>HANDLE</small>${hd}</span><span><small>DATE</small>${now.getDate()} ${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][now.getMonth()]}</span><span><small>GATE</small>G1–G${d.links.length || 1}</span><span><small>FLIGHT</small>LL ${no.slice(3)}</span><span><small>SEAT</small>${(d.links.length * 2 + 1)}A</span></span>
        <span class="lbx-stp">OPEN</span></div>`;
    } else if (btn === 'receipt') {
      head = `<div class="lbx-hd rc"><b class="lbx-nm">${nm}</b><span class="lbx-sub">${esc(d.profile.role || 'LINK RECEIPT')}</span><span class="lbx-meta"><i>${date}</i><i>${no}</i></span></div>`;
    } else {
      head = `<div class="lbx-hd bd"><span class="bd-hole"></span><b class="lbx-nm">${nm}</b><span class="lbx-sub">${esc(d.profile.role || 'STAFF')}</span><span class="lbx-meta"><i>${hd}</i><i>${no}</i></span></div>`;
    }
    foot = `<div class="lbx-ft"><span class="lbx-tot"><small>TOTAL</small> ${d.links.length} LINKS</span><span class="lbx-bar"></span><span class="lbx-th">THANK YOU FOR VISITING ✦</span></div>`;
  }
  const gs = groups(d);
  const body = gs.map(g => {
    const rows = g.links.map(([l, i]) => rowHtml(l, i)).join('');
    const nmh = g.name ? `<button class="lb-nm" type="button" aria-expanded="true">${esc(g.name)}${ms('expand_less')}</button>` : '';
    if (btn === 'sep' || btn === 'pill' || btn === 'outline' || btn === 'text' || btn === 'textline' || btn === 'pop' || btn === 'tile2')
      return `<section class="lblock">${nmh}<div class="lb-list">${g.links.map(([l, i]) => `<div class="lb-card">${rowHtml(l, i)}</div>`).join('')}</div></section>`;
    return `<section class="lblock">${nmh}<div class="lb-card">${rows}</div></section>`;
  }).join('');
  return `<div id="blocks" class="lblocks btn-${btn}">${head}${body}${foot}</div>`;
}

function controls(look, vert) {
  const prevI = look.arrowIcon || 'chevron_left', nextI = NEXT[prevI] || 'chevron_right';
  return `<div id="controls" class="controls${vert ? ' vert' : ''}">
    ${look.show.arrows ? `<button id="prev" class="nav ${look.arrowStyle} md" type="button" aria-label="이전">${ms(prevI)}</button>` : ''}
    ${look.show.dots ? `<div id="dots" class="dots ds-${look.dotStyle}"></div>` : ''}
    ${look.show.arrows ? `<button id="next" class="nav ${look.arrowStyle} md" type="button" aria-label="다음">${ms(nextI)}</button>` : ''}
  </div>`;
}

function snsRow(p) {
  if (!p.sns?.length) return '';
  return `<nav id="sns" class="snsrow sns-${p.snsStyle}">${p.sns.slice(0, 12).map(s => {
    const u = s.type === 'mail' && s.url && !s.url.startsWith('mailto:') ? 'mailto:' + s.url : safeUrl(s.url);
    return `<a class="sns-a sns-${esc(s.type)}" href="${esc(u || '#')}" target="_blank" rel="noopener" style="--brand:${SNS_COLORS[s.type] || '#555'}" aria-label="${esc(s.type)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SNS_SVG[s.type] || SNS_SVG.web}</svg>${p.snsStyle === 'pill' ? `<span>${esc(s.label || s.type)}</span>` : ''}</a>`;
  }).join('')}</nav>`;
}

/* ───────── 그리기 ───────── */
export function renderPage(d, ctx) {
  const { handle: h } = ctx;
  const look = d.look, p = d.profile;
  const tone = toneOf(look);
  const night = isNight(look);
  const b = document.body;
  b.className = `skin-${look.skin} tone-${tone} lay-${look.layout} pat-${look.pattern}${d.music.tracks.length ? ' has-bgm' : ''}${ctx.editing ? ' editing' : ''}${look.wide !== 'off' ? ' wide-' + look.wide + ' wy-' + look.wideY : ''} cur-${look.cursor}`;

  // 색 · 글꼴 · 배경
  const c = look.colors || {};
  const r = document.documentElement.style;
  const setv = (k, v) => v ? r.setProperty(k, v) : r.removeProperty(k);
  setv('--bg', okColor(c.bg)); setv('--neon', okColor(c.neon)); setv('--panel', okColor(c.panel)); setv('--text', okColor(c.text));
  setv('--g1', okColor(c.g1)); setv('--g2', okColor(c.g2)); setv('--g3', okColor(c.g3));
  setv('--pc-accent', okColor(look.accent)); setv('--pc-name', okColor(look.nameColor)); setv('--pc-sub', okColor(look.subColor)); setv('--pc-extra', okColor(look.extraColor));
  setv('--radius', look.radius == null ? '' : look.radius + 'px'); setv('--shadow', look.shadow == null ? '' : String(look.shadow / 100));
  setv('--font', look.font ? `"${look.font}"` : ''); setv('--tfont', look.titleFont ? `"${look.titleFont}"` : '');
  const bgP = img(night && look.bgNightPc ? look.bgNightPc : look.bgPc), bgM = img(night && look.bgNightMobile ? look.bgNightMobile : look.bgMobile) || bgP;
  setv('--bg-pc', bgP ? `url("${bgP}")` : ''); setv('--bg-m', bgM ? `url("${bgM}")` : '');
  setv('--bg-dim', String((look.dim || 0) / 100)); setv('--bg-blur', (look.blur || 0) + 'px');
  let fl = document.getElementById('ll-fonts');
  const href = fontHref([look.font, look.titleFont]);
  if (href) { if (!fl) { fl = document.createElement('link'); fl.id = 'll-fonts'; fl.rel = 'stylesheet'; document.head.appendChild(fl); } if (fl.href !== href) fl.href = href; }
  if (look.font === 'Pretendard' || look.titleFont === 'Pretendard') document.getElementById('ll-pret')?.removeAttribute('media');

  // 탭 제목 · 파비콘
  document.title = p.tabTitle || `${p.name || h} — lovelap`;
  let fav = document.querySelector('link[rel=icon]');
  if (p.favicon && img(p.favicon)) { if (!fav) { fav = document.createElement('link'); fav.rel = 'icon'; document.head.appendChild(fav); } fav.href = img(p.favicon); }

  const L = d.links;
  const active = Math.min(ctx.active ?? startIndex(d), Math.max(0, L.length - 1));
  let main = '';
  if (look.layout === 'one') main = onePage(d, h);
  else if (look.layout === 'v') {
    const split = d.blocks.length ? look.blockSplit : 'none';
    let list = '';
    if (split === 'none') list = L.map((l, i) => card(l, i, active, look.skin)).join('');
    else {
      const gs = groups(d);
      const cur = ctx.block ?? 0;
      if (split === 'tab') list = `<div class="vtabs">${gs.map((g, k) => `<button type="button" class="vtab${k === cur ? ' on' : ''}" data-blk="${k}">${esc(g.name || (g.id ? '블록 ' + k : '링크'))}</button>`).join('')}</div>` + gs[cur].links.map(([l, i]) => card(l, i, active, look.skin)).join('');
      else if (split === 'swipe') list = `<div class="vswipe"><button type="button" data-blk="${(cur - 1 + gs.length) % gs.length}">${ms('chevron_left')}</button><b>${esc(gs[cur].name || (gs[cur].id ? '블록 ' + cur : '링크'))}</b><button type="button" data-blk="${(cur + 1) % gs.length}">${ms('chevron_right')}</button></div>` + gs[cur].links.map(([l, i]) => card(l, i, active, look.skin)).join('');
      else list = gs.map((g, k) => `${g.name || g.id ? `<button type="button" class="vline" data-fold="${k}">${esc(g.name || '블록 ' + k)}${ms('expand_less')}</button>` : ''}<div class="vgrp" data-g="${k}">${g.links.map(([l, i]) => card(l, i, active, look.skin)).join('')}</div>`).join('');
    }
    main = `<section class="carousel vertical swipe-${look.swipe}"><div id="vbar" class="vbar"></div><div id="stage" class="stage vstage">${list}</div>${controls(look, true)}</section>`;
  } else {
    main = `<section class="carousel swipe-${look.swipe}"><div id="vbar" class="vbar"></div><div id="stage" class="stage">${L.map((l, i) => card(l, i, active, look.skin)).join('')}</div>${controls(look, false)}</section>`;
  }
  const nowPanel = look.layout !== 'one' && look.show.panel && L.length ? `<div id="now" class="now glass"><div class="badge">${ms('link')}</div><div class="text"><p class="title"></p><p class="url"><span class="host"></span></p></div><a class="open" href="#" target="_blank" rel="noopener">${ms('arrow_outward')}<span>열기</span></a></div>` : '';
  const empty = !L.length ? `<p class="ll-empty">${ctx.owner ? '아직 링크가 없어요. 「편집」에서 링크를 추가해 보세요.' : '아직 링크가 없어요.'}</p>` : '';
  const foot = look.show.foot ? `<p id="foot" class="foot">${esc(p.footer || `${p.handleText || '@' + h} · ${SITE_HOST}`)}</p>` : '';
  const prof = look.show.pcard && look.pcard !== 'none' ? `<header id="profile" class="profile ${{ s: 'sm', m: 'md', l: 'lg' }[look.psize] || 'md'}">${profileCard(d, h)}</header>`
    : look.show.pcard ? `<header id="profile" class="profile md nocard">${profileCard(d, h)}</header>` : '';

  ctx.root.innerHTML = `<div id="bgimg" class="bgimg"></div>
    <div id="glow" class="glow"><span class="g1"></span><span class="g2"></span><span class="g3"></span></div>
    <div id="page" class="page enter-${look.enter}">${prof}<div class="pmain">${main}${empty}${nowPanel}</div>${snsRow(p)}${foot}</div>`;

  wire(d, ctx, active);
  healImages(ctx.root);
  return active;
}

/* ───────── 움직임 연결 ───────── */
function wire(d, ctx, start) {
  const { root } = ctx;
  const L = d.links, look = d.look;
  let act = start;
  const stage = root.querySelector('#stage');
  const cards = () => [...root.querySelectorAll('#stage .card')];
  const dots = root.querySelector('#dots');

  // 프로필 카드 뒤집기 · 블록 접기
  root.querySelector('[data-flip]')?.addEventListener('click', e => e.currentTarget.closest('.pcard').classList.toggle('flipped'));
  root.querySelectorAll('.lb-nm').forEach(b => b.addEventListener('click', () => { const s = b.closest('.lblock'); s.classList.toggle('folded'); b.setAttribute('aria-expanded', !s.classList.contains('folded')); }));
  root.querySelectorAll('[data-fold]').forEach(b => b.addEventListener('click', () => { root.querySelector(`.vgrp[data-g="${b.dataset.fold}"]`).classList.toggle('folded'); b.classList.toggle('folded'); }));
  root.querySelectorAll('[data-blk]').forEach(b => b.addEventListener('click', () => { ctx.block = +b.dataset.blk; ctx.rerender?.(); }));

  const setActive = (i, scroll = true) => {
    if (!L.length) return;
    act = (i + L.length) % L.length; ctx.active = act;
    const cs = cards();
    cs.forEach(c => { const k = +c.dataset.i; c.classList.toggle('is-active', k === act); c.style.setProperty('--off', k - act); c.style.setProperty('--abs', Math.abs(k - act)); });
    if (dots) {
      if (look.dotStyle === 'num') dots.innerHTML = `<span class="dnum">${act + 1} / ${L.length}</span>`;
      else { if (dots.children.length !== L.length) dots.innerHTML = L.map((_, k) => `<button class="dot" type="button" aria-label="${k + 1}번째 링크" data-k="${k}"></button>`).join(''); [...dots.children].forEach((x, k) => x.classList.toggle('is-active', k === act)); }
    }
    const l = L[act], now = root.querySelector('#now');
    if (now && l) {
      now.querySelector('.title').textContent = lTitle(l);
      now.querySelector('.host').textContent = lHost(l) || l.desc || '';
      now.querySelector('.badge .ms').textContent = l.lock ? 'lock' : (l.icon || 'link');
      const o = now.querySelector('.open'); o.href = lHref(l); o.dataset.i = act; o.style.setProperty('--cc', okColor(l.color, 'var(--neon)'));
    }
    const vb = root.querySelector('#vbar'); if (vb) vb.style.setProperty('--p', L.length > 1 ? act / (L.length - 1) : 1);
    if (scroll && look.layout === 'v') { const c = cs.find(c => +c.dataset.i === act); c?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  };
  ctx.setActive = setActive;

  // 링크 열기 (잠금 · 효과 · 통계)
  const open = async (i, ev) => {
    const l = L[i]; if (!l) return;
    let url = safeUrl(l.url);
    if (l.lock && !(ctx.owner && url)) {
      ev?.preventDefault();
      url = await unlock(l, d, ctx); if (!url) return;
    } else if (!url) { ev?.preventDefault(); return; }
    if (!ctx.owner) ctx.be?.click(ctx.handle, l.id);
    if (!ctx.editing && look.click !== 'none') {
      ev?.preventDefault();
      clickFx(look.click, okColor(l.color, getComputedStyle(document.documentElement).getPropertyValue('--neon') || '#ff5ea8'), ev);
      setTimeout(() => { const w = window.open(url, '_blank', 'noopener'); if (!w) location.href = url; }, look.click === 'shatter' ? 700 : 480);
    } else if (l.lock) { const w = window.open(url, '_blank', 'noopener'); if (!w) location.href = url; }
  };

  stage?.addEventListener('click', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const i = +c.dataset.i;
    if (i !== act) { e.preventDefault(); setActive(i); return; }
    open(i, e);
  });
  root.querySelector('#now .open')?.addEventListener('click', e => open(+e.currentTarget.dataset.i, e));
  root.querySelectorAll('.lb-row').forEach(a => a.addEventListener('click', e => open(+a.dataset.i, e)));
  root.querySelector('#prev')?.addEventListener('click', () => setActive(act - 1));
  root.querySelector('#next')?.addEventListener('click', () => setActive(act + 1));
  dots?.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) setActive(+b.dataset.k); });

  // 밀어서 넘기기
  if (stage && look.swipe === 'list') {
    let sx = 0, sy = 0, on = false;
    stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; on = true; });
    stage.addEventListener('pointerup', e => {
      if (!on) return; on = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      const v = look.layout === 'v';
      const dd = v ? dy : dx;
      if (Math.abs(dd) > 40 && Math.abs(dd) > Math.abs(v ? dx : dy)) { setActive(act + (dd < 0 ? 1 : -1)); stage.dataset.swiped = '1'; setTimeout(() => delete stage.dataset.swiped, 50); }
    });
    stage.addEventListener('click', e => { if (stage.dataset.swiped) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  if (!ctx.keysBound) {
    ctx.keysBound = true;
    addEventListener('keydown', e => {
      if (e.target.closest?.('input,textarea,select,[contenteditable]') || document.body.classList.contains('editing') && e.composedPath().some(n => n.id === 'll-editor-host')) return;
      const v = d.look.layout === 'v';
      if (e.key === (v ? 'ArrowDown' : 'ArrowRight')) ctx.setActive?.((ctx.active ?? 0) + 1);
      if (e.key === (v ? 'ArrowUp' : 'ArrowLeft')) ctx.setActive?.((ctx.active ?? 0) - 1);
    });
  }
  setActive(act, false);
}

/* 잠긴 링크 열기 */
async function unlock(l, d, ctx) {
  const key = `ll-un-${ctx.handle}-${l.id}`;
  const remembered = store.sget(key);
  if (remembered) return remembered;
  return new Promise(res => {
    const w = document.createElement('div');
    w.className = 'll-lock';
    w.innerHTML = `<div class="ll-lock-in" role="dialog" aria-modal="true">
      <button class="ll-lock-x" type="button" aria-label="닫기">${ms('close')}</button>
      ${ms('lock', 'll-lock-ic')}<b>LOCKED</b><small>ENTER PASSWORD</small>
      <form><input type="password" placeholder="PASSWORD" aria-label="비밀번호" autocomplete="off"><button type="submit">UNLOCK</button></form>
      <p class="ll-lock-msg" role="status"></p>
      <p class="ll-lock-note">비밀번호를 넣어야 열리는 링크예요. 맞으면 이 탭을 닫기 전까지 다시 묻지 않아요.</p></div>`;
    document.body.appendChild(w);
    const inp = w.querySelector('input'); inp.focus();
    const close = v => { w.remove(); res(v); };
    w.querySelector('.ll-lock-x').onclick = () => close(null);
    w.addEventListener('click', e => { if (e.target === w) close(null); });
    w.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      try {
        const box = l.lock.box;
        const out = await unseal(box, inp.value);
        const url = safeUrl(out.url);
        store.sset(key, url); close(url);
      } catch { w.querySelector('.ll-lock-msg').textContent = '비밀번호가 달라요'; inp.select(); }
    };
  });
}

/* 링크 누를 때 효과 */
function clickFx(kind, color, ev) {
  if (kind === 'shatter') return shatterFx(ev);
  const f = document.createElement('div');
  f.className = 'll-cfx cfx-' + kind;
  f.style.setProperty('--c', color.trim() || '#ff5ea8');
  const x = ev?.clientX ?? innerWidth / 2, y = ev?.clientY ?? innerHeight / 2;
  f.style.setProperty('--x', x + 'px'); f.style.setProperty('--y', y + 'px');
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

/* 링크 누를 때: 총 맞은 유리처럼 화면이 깨져요 */
function shatterFx(ev) {
  const x = ev?.clientX ?? innerWidth / 2, y = ev?.clientY ?? innerHeight / 2;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const f = document.createElement('div'); f.className = 'll-shatter';
  f.innerHTML = `<i class="sh-flash" style="left:${x}px;top:${y}px"></i><span style="left:${x}px;top:${y}px">${crackSvg(R, 14, 4, 'rgba(255,255,255,.9)')}</span><i class="sh-hole" style="left:${x}px;top:${y}px"></i>`;
  document.body.appendChild(f);
  const r = document.getElementById('ll-root'); r?.classList.remove('ll-shake'); void r?.offsetWidth; r?.classList.add('ll-shake');
  setTimeout(() => f.remove(), 1100);
}

/* 시계 · 곡 변수: var(--ll-time) 같은 것 */
let clockT = null;
export function startClock(look) {
  clearInterval(clockT);
  const KO = ['일', '월', '화', '수', '목', '금', '토'];
  const tick = () => {
    const n = new Date(), s = document.documentElement.style;
    const q = v => `"${String(v).replace(/"/g, '')}"`;
    const hh = String(n.getHours()).padStart(2, '0'), mm = String(n.getMinutes()).padStart(2, '0'), ss = String(n.getSeconds()).padStart(2, '0');
    const h12 = n.getHours() % 12 || 12;
    s.setProperty('--ll-time', q(`${hh}:${mm}`));
    s.setProperty('--ll-time12', q(`${h12}:${mm}`));
    s.setProperty('--ll-ampm', q(n.getHours() < 12 ? '오전' : '오후'));
    s.setProperty('--ll-ampm-en', q(n.getHours() < 12 ? 'AM' : 'PM'));
    s.setProperty('--ll-hour', q(hh)); s.setProperty('--ll-min', q(mm)); s.setProperty('--ll-sec', q(ss));
    s.setProperty('--ll-date', q(`${n.getFullYear()}.${String(n.getMonth() + 1).padStart(2, '0')}.${String(n.getDate()).padStart(2, '0')}`));
    s.setProperty('--ll-date-ko', q(`${n.getMonth() + 1}월 ${n.getDate()}일 ${KO[n.getDay()]}요일`));
    s.setProperty('--ll-day', q(['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][n.getDay()]));
    s.setProperty('--ll-year', q(n.getFullYear()));
  };
  tick();
  clockT = setInterval(tick, look.clock === 'sec' ? 1000 : 15000);
}

/* 자유 CSS */
export function applyUserCss(css) {
  let s = document.getElementById('usercss');
  if (!s) { s = document.createElement('style'); s.id = 'usercss'; document.head.appendChild(s); }
  const off = new URLSearchParams(location.search).has('nocss');
  s.textContent = off ? '' : String(css || '').replace(/<\/style/gi, '');
}

export { mountMusic, mountEffects, CURSOR_GLYPH };
