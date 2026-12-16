// 편집 창 — 링크 · 프로필 · 음악 · 꾸미기 · 관리
// 편집 창은 그림자 영역(shadow DOM) 안에 있어서, 자유 CSS가 편집 창을 깨뜨리지 못해요.
import { esc, ms, clone, okColor, safeUrl, shrinkImage, pickFile, toast, ask, copy, downloadText, readFile, seal, host } from './util.js';
import { newLink, ICON_CATS, FX, PLAYERS, POS9, SKINS, TONES, LAYOUTS, defaultPage } from './data.js';
import { img, cacheAsset } from './page.js';
import { ytId, ytTitle } from './music.js';
import { SITE_HOST } from './config.js';

const CSS = `
:host{all:initial}
*{box-sizing:border-box;min-width:0}
.fab{position:fixed;right:14px;top:14px;z-index:2147483600;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:99px;border:0;background:#16131d;color:#fff;font:700 14px Pretendard,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}
.ms{font-family:'Material Symbols Rounded';font-weight:normal;font-style:normal;font-size:20px;line-height:1;display:inline-block;-webkit-font-smoothing:antialiased;font-feature-settings:'liga';overflow:hidden;width:1em}
.panel{position:fixed;z-index:2147483601;right:0;top:0;bottom:0;width:min(420px,100vw);display:flex;flex-direction:column;background:#fbfafc;color:#1c1a22;font:15px/1.5 Pretendard,system-ui,sans-serif;box-shadow:-10px 0 40px rgba(0,0,0,.2)}
@media (max-width:640px){.panel{top:auto;height:62dvh;width:100vw;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.25)}}
.panel.tall{height:94dvh}
.hd{display:flex;align-items:center;gap:4px;padding:10px 10px 6px 16px}
.hd h2{flex:1;margin:0;font-size:17px}
.ib{width:40px;height:40px;border-radius:12px;border:0;background:none;color:inherit;display:grid;place-items:center;cursor:pointer}
.ib:hover{background:#efeaf4}.ib:disabled{opacity:.3;cursor:default}
.tabs{display:flex;gap:4px;padding:0 10px 8px;border-bottom:1px solid #ebe6f0}
.tab{flex:1;min-height:52px;border:0;border-radius:12px;background:none;color:#6d6677;font:600 12px Pretendard,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}
.tab.on{background:#f0e9f7;color:#7a3fd0}
.body{flex:1;overflow:auto;padding:14px 14px 40px;overscroll-behavior:contain}
.hint{font-size:13px;color:#7a7385;margin:0 0 12px}
h3{font-size:14px;margin:18px 0 8px;display:flex;justify-content:space-between;align-items:center}
label{display:block;font-size:13px;color:#6d6677;margin:10px 0 4px;font-weight:600}
input[type=text],input[type=url],input[type=password],input[type=email],input[type=search],textarea,select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #ddd6e5;background:#fff;color:inherit;font:16px Pretendard,sans-serif}
textarea{min-height:90px;resize:vertical}
textarea.code{font:13px/1.45 ui-monospace,Menlo,monospace;min-height:260px;white-space:pre;tab-size:2}
input[type=color]{width:44px;height:36px;padding:2px;border:1px solid #ddd6e5;border-radius:8px;background:#fff}
input[type=range]{width:100%;accent-color:#7a3fd0}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #ddd6e5;background:#fff;color:inherit;font:600 14px Pretendard,sans-serif;cursor:pointer}
.btn.pri{background:#7a3fd0;border-color:#7a3fd0;color:#fff}
.btn.danger{color:#d0303f;border-color:#f2c2c8}
.btn.sm{min-height:32px;padding:0 10px;font-size:13px}
.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.row>input[type=text],.row>input[type=url]{flex:1}
.chk{display:flex;align-items:center;gap:8px;font-weight:500;color:inherit;font-size:14px}
.chk input{width:18px;height:18px;accent-color:#7a3fd0}
.seg{display:flex;flex-wrap:wrap;gap:6px}
.seg button{min-height:36px;padding:0 12px;border-radius:99px;border:1px solid #ddd6e5;background:#fff;font:600 13px Pretendard,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:4px;color:inherit}
.seg button.on{background:#7a3fd0;border-color:#7a3fd0;color:#fff}
.lk{border:1px solid #e6e0ec;border-radius:14px;background:#fff;margin:8px 0;overflow:hidden}
.lk-h{display:flex;align-items:center;gap:10px;padding:8px 10px;cursor:pointer;min-height:56px}
.lk-th{width:40px;height:40px;border-radius:10px;background:#f0e9f7;display:grid;place-items:center;overflow:hidden;flex:none;color:#7a3fd0}
.lk-th img{width:100%;height:100%;object-fit:cover}
.lk-t{flex:1;display:flex;flex-direction:column;overflow:hidden}
.lk-t b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lk-t small{color:#8a8394;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lk-b{padding:4px 12px 14px;border-top:1px solid #f0ebf4}
.pic{display:flex;gap:12px;align-items:center;margin-top:10px}
.pic-box{width:96px;height:128px;border-radius:12px;background:#f0e9f7;overflow:hidden;flex:none;display:grid;place-items:center;color:#7a3fd0;position:relative}
.pic-box img{width:100%;height:100%;object-fit:cover}
.pic-btns{display:flex;flex-direction:column;gap:6px;flex:1}
.tools{display:flex;gap:4px;flex-wrap:wrap;margin-top:12px}
.tag{font-size:11px;padding:1px 6px;border-radius:6px;background:#f0e9f7;color:#7a3fd0;margin-left:4px}
.icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;max-height:220px;overflow:auto;margin-top:8px}
.icons button{height:44px;border:0;border-radius:10px;background:#f6f2fa;cursor:pointer;color:#1c1a22}
.icons button:hover{background:#e9def5}
.cats{display:flex;gap:4px;overflow:auto;margin-top:8px}
.cats button{flex:none;border:0;border-radius:99px;padding:4px 10px;background:#f0e9f7;font:600 12px Pretendard,sans-serif;cursor:pointer;color:inherit}
.cats button.on{background:#7a3fd0;color:#fff}
.trk{display:flex;gap:6px;align-items:center;border:1px solid #e6e0ec;border-radius:12px;padding:8px;margin:6px 0;background:#fff}
.trk div{flex:1;display:flex;flex-direction:column;gap:4px}
.trk input{padding:6px 8px;font-size:14px}
.box{border:1px solid #e6e0ec;border-radius:14px;background:#fff;padding:12px;margin:8px 0}
.grid9{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:180px}
.grid9 button{height:34px;border-radius:8px;border:1px solid #ddd6e5;background:#fff;cursor:pointer;font-size:11px;color:inherit}
.grid9 button.on{background:#7a3fd0;color:#fff;border-color:#7a3fd0}
.save{font-size:12px;color:#8a8394;padding:0 16px 6px}
.ll-modal{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:rgba(10,8,20,.45);padding:20px}
`;

const tabs = [['links', 'link', '링크'], ['profile', 'person', '프로필'], ['music', 'music_note', '음악'], ['look', 'palette', '꾸미기'], ['info', 'article', '인포'], ['manage', 'manage_accounts', '관리']];
const opened = new Set();

export function mountEditor(ctx) {
  // ctx: { be, handle, data, onChange(data, {now}), onSave(data), onClose, onHandleChanged(h) }
  document.getElementById('ll-editor-host')?.remove();
  const hostEl = document.createElement('div');
  hostEl.id = 'll-editor-host';
  document.body.appendChild(hostEl);
  const root = hostEl.attachShadow({ mode: 'open' });
  let d = ctx.data, tab = 'links', open = false, iconCat = '기본', iconFor = null;
  const hist = [clone(d)]; let hi = 0;
  let saveState = '';

  const commit = (opt = {}) => {
    if (!opt.noHist) { hist.splice(hi + 1); hist.push(clone(d)); if (hist.length > 80) hist.shift(); hi = hist.length - 1; }
    ctx.onChange(d, opt);
    saveState = '저장 중…'; paintSave();
    queueSave();
  };
  let st; const queueSave = () => { clearTimeout(st); st = setTimeout(async () => { try { await ctx.onSave(d); saveState = '저장했어요'; } catch (e) { console.error(e); saveState = '저장을 못 했어요 — 다시 시도해 주세요'; } paintSave(); }, 900); };
  const paintSave = () => { const s = root.querySelector('.save'); if (s) s.textContent = saveState; const u = root.querySelector('#undo'), r = root.querySelector('#redo'); if (u) u.disabled = hi <= 0; if (r) r.disabled = hi >= hist.length - 1; };

  function draw() {
    if (!open) {
      root.innerHTML = `<style>${CSS}</style><button class="fab" id="openEd">${ms('edit')}편집</button>`;
      root.getElementById('openEd').onclick = () => { open = true; document.body.classList.add('editing'); ctx.onOpen?.(true); draw(); };
      return;
    }
    root.innerHTML = `<style>${CSS}</style>
    <div class="panel${tab === 'look' || tab === 'links' ? '' : ''}" role="dialog" aria-label="편집">
      <div class="hd"><h2>편집</h2>
        <button class="ib" id="undo" title="되돌리기" aria-label="되돌리기">${ms('undo')}</button>
        <button class="ib" id="redo" title="다시 하기" aria-label="다시 하기">${ms('redo')}</button>
        <button class="ib" id="tall" title="크게 · 작게" aria-label="창 크기">${ms('height')}</button>
        <button class="ib" id="close" title="닫기" aria-label="닫기">${ms('close')}</button></div>
      <div class="save" role="status">${esc(saveState)}</div>
      <div class="tabs" role="tablist">${tabs.map(([k, i, n]) => `<button class="tab${k === tab ? ' on' : ''}" data-tab="${k}" role="tab">${ms(i)}${n}</button>`).join('')}</div>
      <div class="body" id="body"></div>
    </div>`;
    const $ = s => root.querySelector(s);
    $('#close').onclick = () => { open = false; document.body.classList.remove('editing'); ctx.onOpen?.(false); draw(); };
    $('#tall').onclick = () => $('.panel').classList.toggle('tall');
    $('#undo').onclick = () => { if (hi > 0) { hi--; d = clone(hist[hi]); ctx.data = d; commit({ noHist: true, now: true }); body(); } };
    $('#redo').onclick = () => { if (hi < hist.length - 1) { hi++; d = clone(hist[hi]); ctx.data = d; commit({ noHist: true, now: true }); body(); } };
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
    paintSave();
    body();
  }

  const B = () => root.getElementById('body');
  function body() {
    const el = B(); if (!el) return;
    ({ links: linksTab, profile: profileTab, music: musicTab, look: lookTab, info: infoTab, manage: manageTab })[tab](el);
  }

  // 입력 칸 연결 도우미
  const bindInputs = (el, obj, after) => {
    el.querySelectorAll('[data-k]').forEach(inp => {
      const k = inp.dataset.k;
      const ev = inp.type === 'checkbox' || inp.tagName === 'SELECT' || inp.type === 'color' ? 'change' : 'input';
      inp.addEventListener(ev, () => {
        let v = inp.type === 'checkbox' ? inp.checked : inp.type === 'range' || inp.dataset.num ? +inp.value : inp.value;
        const path = k.split('.'); let o = obj(); for (let i = 0; i < path.length - 1; i++) o = o[path[i]];
        o[path.at(-1)] = v; after?.(k, v); commit();
      });
      if (inp.type === 'color') inp.addEventListener('input', () => { const path = k.split('.'); let o = obj(); for (let i = 0; i < path.length - 1; i++) o = o[path[i]]; o[path.at(-1)] = inp.value; ctx.onChange(d, {}); });
    });
  };
  const seg = (name, list, cur) => `<div class="seg" data-seg="${name}">${list.map(([v, i, n]) => `<button type="button" data-v="${esc(v)}" class="${String(cur) === String(v) ? 'on' : ''}">${i ? ms(i) : ''}${esc(n ?? i)}</button>`).join('')}</div>`;
  const bindSeg = (el, set) => el.querySelectorAll('[data-seg]').forEach(s => s.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    set(s.dataset.seg, b.dataset.v); commit();
  }));

  async function upload(kind = 'img', max = 1600) {
    const f = await pickFile('image/*'); if (!f) return null;
    if (f.size > 15e6) { toast('사진이 너무 커요 (15MB까지)'); return null; }
    toast('사진 올리는 중…');
    try {
      const data = await shrinkImage(f, max, .84);
      const ref = await ctx.be.putImage(data);
      cacheAsset(ref, data); toast('올렸어요'); return ref;
    } catch (e) { console.error(e); toast('사진을 못 올렸어요'); return null; }
  }

  /* ───────── 링크 ───────── */
  function linksTab(el) {
    el.innerHTML = `<p class="hint">줄을 누르면 펼쳐져요. 사진 · 주소 · 제목을 바꾸면 바로 저장돼요.</p>
      <h3>링크 ${d.links.length}개 <button class="btn sm" id="all">${ms('unfold_more')}모두 펼치기</button></h3>
      <div id="list">${d.links.map((l, i) => linkRow(l, i)).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="add">${ms('add')}링크 추가</button></div>`;
    el.querySelector('#add').onclick = () => { const l = newLink(); d.links.push(l); opened.add(l.id); ctx.active = d.links.length - 1; commit({ now: true }); linksTab(el); el.querySelector(`[data-id="${l.id}"] input[data-f=title]`)?.select(); };
    el.querySelector('#all').onclick = () => { const all = d.links.every(l => opened.has(l.id)); d.links.forEach(l => all ? opened.delete(l.id) : opened.add(l.id)); linksTab(el); };
    el.querySelectorAll('.lk').forEach(box => wireLink(el, box));
  }
  function linkRow(l, i) {
    const ph = img(l.img), on = opened.has(l.id), lockOn = !!l.lock;
    return `<div class="lk" data-id="${l.id}">
      <div class="lk-h" data-toggle><span class="lk-th">${ph ? `<img src="${esc(ph)}" alt="">` : ms(l.lock ? 'lock' : l.icon || 'link')}</span>
        <span class="lk-t"><b>${esc(l.title || '제목 없음')}${d.pinFirst === l.id ? '<span class="tag">처음</span>' : ''}${lockOn ? '<span class="tag">잠김</span>' : ''}</b><small>${esc(host(l.url) || l.url || '주소 없음')}</small></span>${ms(on ? 'expand_less' : 'expand_more')}</div>
      ${on ? `<div class="lk-b">
        <div class="pic"><div class="pic-box">${ph ? `<img src="${esc(ph)}" alt="" style="object-position:${l.x}% ${l.y}%;transform:scale(${l.zoom})">` : ms(l.icon || 'image')}</div>
          <div class="pic-btns"><button class="btn sm" data-a="pic">${ms('add_photo_alternate')}${ph ? '사진 바꾸기' : '사진 올리기'}</button>
          ${ph ? `<button class="btn sm" data-a="unpic">${ms('hide_image')}사진 지우기</button>` : ''}
          <button class="btn sm" data-a="icon">${ms(l.icon || 'favorite')}아이콘 고르기</button></div></div>
        ${ph ? `<label>사진 확대</label><input type="range" min="1" max="3" step=".05" data-f="zoom" value="${l.zoom}">
          <label>가로 위치</label><input type="range" min="0" max="100" data-f="x" value="${l.x}">
          <label>세로 위치</label><input type="range" min="0" max="100" data-f="y" value="${l.y}">
          <button class="btn sm" data-a="picreset" style="margin-top:6px">원래대로</button>` : ''}
        <div class="icp" hidden></div>
        <label>제목</label><input type="text" data-f="title" value="${esc(l.title)}" maxlength="60">
        <label>설명</label><input type="text" data-f="desc" value="${esc(l.desc)}" maxlength="120">
        <label>주소 (URL)</label><input type="url" data-f="url" value="${esc(l.url)}" placeholder="https://" inputmode="url" autocapitalize="off">
        <div class="row" style="margin-top:10px"><label style="margin:0">카드 색</label><input type="color" data-f="color" value="${okColor(l.color, '#ff5ea8')}"><button class="btn sm" data-a="nocolor">기본색</button></div>
        <label class="chk" style="margin-top:12px"><input type="checkbox" data-f="hideHost" ${l.hideHost ? 'checked' : ''}>주소 숨기기 (링크는 그대로 열려요)</label>
        <label class="chk"><input type="checkbox" data-a="lock" ${lockOn ? 'checked' : ''}>${ms('lock')}비밀번호로 잠그기</label>
        ${lockOn ? `<div class="box"><label style="margin-top:0">비밀번호 (8자 이상)</label><input type="password" data-a="lockpw" value="${esc(l.lock.pw || '')}" autocomplete="new-password">
          <label class="chk"><input type="checkbox" data-a="lockhide" ${l.lock.hideName ? 'checked' : ''}>이름도 숨기기 (LOCKED로 보여요)</label>
          <p class="hint" style="margin:6px 0 0">주소는 암호로 바뀌어 저장돼요. 방문자는 비밀번호를 넣어야 열 수 있어요.</p></div>` : ''}
        <div class="tools">
          <button class="btn sm" data-a="up" title="위로">${ms('arrow_upward')}</button><button class="btn sm" data-a="down" title="아래로">${ms('arrow_downward')}</button>
          <button class="btn sm" data-a="pin">${ms('keep')}${d.pinFirst === l.id ? '고정 풀기' : '처음 카드로'}</button>
          <button class="btn sm" data-a="dup">${ms('content_copy')}복제</button>
          <button class="btn sm danger" data-a="del">${ms('delete')}삭제</button></div>
      </div>` : ''}</div>`;
  }
  function wireLink(el, box) {
    const id = box.dataset.id; const L = () => d.links.find(x => x.id === id); const idx = () => d.links.findIndex(x => x.id === id);
    box.querySelector('[data-toggle]').onclick = () => { opened.has(id) ? opened.delete(id) : opened.add(id); ctx.active = idx(); ctx.onChange(d, { now: true, focus: idx() }); linksTab(el); };
    box.querySelectorAll('[data-f]').forEach(inp => {
      const f = inp.dataset.f;
      const ev = inp.type === 'checkbox' || inp.type === 'color' ? 'change' : 'input';
      inp.addEventListener(ev, () => {
        const l = L(); l[f] = inp.type === 'checkbox' ? inp.checked : inp.type === 'range' ? +inp.value : inp.value;
        if (f === 'zoom' || f === 'x' || f === 'y') { const im = box.querySelector('.pic-box img'); if (im) { im.style.objectPosition = `${l.x}% ${l.y}%`; im.style.transform = `scale(${l.zoom})`; } }
        if (f === 'title' || f === 'url') { box.querySelector('.lk-t b').firstChild.textContent = l.title || '제목 없음'; box.querySelector('.lk-t small').textContent = host(l.url) || l.url || '주소 없음'; }
        if (f === 'url' && l.url && !safeUrl(l.url)) inp.setCustomValidity('주소를 확인해 주세요'); else inp.setCustomValidity('');
        commit();
      });
    });
    box.querySelectorAll('[data-a]').forEach(b => {
      const a = b.dataset.a;
      const run = async () => {
        const l = L(), i = idx();
        if (a === 'pic') { const ref = await upload('img', 1200); if (ref) { l.img = ref; commit({ now: true }); linksTab(el); } }
        if (a === 'unpic') { l.img = ''; commit({ now: true }); linksTab(el); }
        if (a === 'picreset') { l.zoom = 1; l.x = 50; l.y = 50; commit({ now: true }); linksTab(el); }
        if (a === 'nocolor') { l.color = ''; commit({ now: true }); }
        if (a === 'icon') { const p = box.querySelector('.icp'); p.hidden = !p.hidden; if (!p.hidden) iconPicker(p, name => { l.icon = name; commit({ now: true }); linksTab(el); }); }
        if (a === 'up' && i > 0) { [d.links[i - 1], d.links[i]] = [d.links[i], d.links[i - 1]]; ctx.active = i - 1; commit({ now: true }); linksTab(el); }
        if (a === 'down' && i < d.links.length - 1) { [d.links[i + 1], d.links[i]] = [d.links[i], d.links[i + 1]]; ctx.active = i + 1; commit({ now: true }); linksTab(el); }
        if (a === 'pin') { d.pinFirst = d.pinFirst === id ? null : id; commit({ now: true }); linksTab(el); }
        if (a === 'dup') { const c = { ...clone(l), id: newLink().id, title: l.title + ' 복사' }; d.links.splice(i + 1, 0, c); opened.add(c.id); commit({ now: true }); linksTab(el); }
        if (a === 'del') { if (await ask({ title: `「${l.title || '제목 없음'}」 링크를 지울까요?`, body: '되돌리기 단추로 다시 살릴 수 있어요.', ok: '삭제', danger: true })) { d.links.splice(i, 1); if (d.pinFirst === id) d.pinFirst = null; ctx.active = Math.max(0, i - 1); commit({ now: true }); linksTab(el); } }
      };
      if (a === 'lock') b.addEventListener('change', () => { const l = L(); l.lock = b.checked ? { pw: '', hideName: false } : null; commit({ now: true }); linksTab(el); });
      else if (a === 'lockpw') b.addEventListener('input', () => { L().lock.pw = b.value; b.setCustomValidity(b.value.length >= 8 ? '' : '8자 이상'); if (b.value.length >= 8) commit(); });
      else if (a === 'lockhide') b.addEventListener('change', () => { L().lock.hideName = b.checked; commit({ now: true }); });
      else b.addEventListener('click', run);
    });
  }
  function iconPicker(p, done) {
    const paint = () => {
      p.innerHTML = `<div class="row"><input type="text" placeholder="직접 입력 — 예: favorite, music_note" id="icx"><button class="btn sm" id="icok">사용</button></div>
        <div class="cats">${Object.keys(ICON_CATS).map(c => `<button type="button" class="${c === iconCat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div>
        <div class="icons">${ICON_CATS[iconCat].split(' ').map(n => `<button type="button" data-n="${n}" title="${n}">${ms(n)}</button>`).join('')}</div>
        <p class="hint" style="margin-top:6px">목록에 없는 아이콘은 fonts.google.com/icons 에서 이름을 복사해 붙여 넣어요.</p>`;
      p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { iconCat = b.dataset.c; paint(); });
      p.querySelectorAll('[data-n]').forEach(b => b.onclick = () => done(b.dataset.n));
      p.querySelector('#icok').onclick = () => { const v = p.querySelector('#icx').value.trim().toLowerCase().replace(/\s+/g, '_'); if (v) done(v); };
    };
    paint();
  }

  /* ───────── 프로필 ───────── */
  function profileTab(el) {
    const p = d.profile, ph = img(p.photo), hd = img(p.header);
    el.innerHTML = `<p class="hint">맨 위 프로필 카드예요. 안 보이게 하려면 「꾸미기 → 보이기」에서 꺼요.</p>
      <div class="pic"><div class="pic-box" style="width:80px;height:80px;border-radius:50%">${ph ? `<img src="${esc(ph)}" alt="">` : ms(p.icon || 'sentiment_satisfied')}</div>
        <div class="pic-btns"><button class="btn sm" data-a="photo">${ms('add_a_photo')}프로필 사진</button>${ph ? `<button class="btn sm" data-a="unphoto">사진 지우기</button>` : ''}<button class="btn sm" data-a="icon">${ms('mood')}아이콘 고르기</button></div></div>
      <div class="icp" hidden></div>
      <div class="pic"><div class="pic-box" style="width:140px;height:60px">${hd ? `<img src="${esc(hd)}" alt="">` : ms('panorama')}</div>
        <div class="pic-btns"><button class="btn sm" data-a="header">${ms('add_photo_alternate')}헤더 사진</button>${hd ? `<button class="btn sm" data-a="unheader">지우기</button>` : ''}</div></div>
      <label>이름</label><input type="text" data-k="name" value="${esc(p.name)}" maxlength="40">
      <label>핸들 (표시용)</label><input type="text" data-k="handleText" value="${esc(p.handleText)}" maxlength="30">
      <label>한 줄 소개 · 직함</label><input type="text" data-k="role" value="${esc(p.role)}" maxlength="60">
      <label>소개</label><textarea data-k="bio" maxlength="600">${esc(p.bio)}</textarea>
      <label>말풍선 (40자까지 · 비우면 안 보여요)</label><input type="text" data-k="bubble" value="${esc(p.bubble)}" maxlength="40">
      <label>태그 (쉼표로 나눠요)</label><input type="text" data-k="tags" value="${esc(p.tags)}" maxlength="200">
      <label>페이지 맨 아래 문구</label><input type="text" data-k="footer" value="${esc(p.footer)}" placeholder="${esc((p.handleText || '@' + ctx.handle) + ' · ' + SITE_HOST)}" maxlength="80">
      <label>브라우저 탭 제목</label><input type="text" data-k="tabTitle" value="${esc(p.tabTitle)}" placeholder="${esc((p.name || ctx.handle) + ' — lovelap')}" maxlength="60">`;
    bindInputs(el, () => d.profile);
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'photo') { const r = await upload('img', 600); if (r) { p.photo = r; commit({ now: true }); profileTab(el); } }
      if (a === 'unphoto') { p.photo = ''; commit({ now: true }); profileTab(el); }
      if (a === 'header') { const r = await upload('img', 1400); if (r) { p.header = r; commit({ now: true }); profileTab(el); } }
      if (a === 'unheader') { p.header = ''; commit({ now: true }); profileTab(el); }
      if (a === 'icon') { const box = el.querySelector('.icp'); box.hidden = !box.hidden; if (!box.hidden) iconPicker(box, n => { p.icon = n; commit({ now: true }); profileTab(el); }); }
    });
  }

  /* ───────── 음악 ───────── */
  function musicTab(el) {
    const m = d.music, mob = innerWidth < 768;
    el.innerHTML = `<p class="hint">유튜브 링크나 mp3 주소를 넣으면 배경 음악이 돼요. 위에서부터 순서대로 이어서 나와요.</p>
      <div class="row"><input type="url" id="tu" placeholder="https://youtu.be/… 또는 https://…/song.mp3" autocapitalize="off"><button class="btn pri" id="tadd">${ms('add')}추가</button></div>
      <div class="row" style="margin-top:6px"><button class="btn sm" id="tup">${ms('upload_file')}mp3 파일 올리기</button>${m.tracks.length ? `<button class="btn sm danger" id="tclr">${ms('delete_sweep')}모두 지우기</button>` : ''}</div>
      <div id="trks">${m.tracks.map((t, i) => `<div class="trk" data-i="${i}"><span>${ms(ytId(t.src) ? 'smart_display' : 'music_note')}</span><div><input type="text" data-t="title" value="${esc(t.title)}" placeholder="${i + 1}번 곡 제목"><input type="text" data-t="artist" value="${esc(t.artist)}" placeholder="아티스트 (선택)"></div>
        <div style="flex:none"><button class="ib" data-m="up" aria-label="위로">${ms('arrow_upward')}</button><button class="ib" data-m="del" aria-label="빼기">${ms('close')}</button></div></div>`).join('')}</div>
      <p class="hint">30곡까지 · 유튜브는 제목을 자동으로 가져와요.</p>
      <h3>플레이어 모양</h3>
      <select id="pst">${PLAYERS.map(([v, n]) => `<option value="${v}" ${m.style === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <h3>자리 <span class="hint" style="margin:0">지금 화면: ${mob ? '폰' : 'PC'}</span></h3>
      <div class="row" style="align-items:flex-start;gap:20px">
        <div><label style="margin-top:0">PC</label><div class="grid9" data-pos="posPc">${POS9.map((n, k) => `<button type="button" data-v="${k + 1}" class="${m.posPc === k + 1 && !m.dragPc ? 'on' : ''}" title="${n}">${k + 1}</button>`).join('')}</div></div>
        <div><label style="margin-top:0">폰</label><div class="grid9" data-pos="posMobile">${POS9.map((n, k) => `<button type="button" data-v="${k + 1}" class="${m.posMobile === k + 1 && !m.dragMobile ? 'on' : ''}" title="${n}">${k + 1}</button>`).join('')}</div></div></div>
      <p class="hint" style="margin-top:8px">편집 창이 열려 있을 때 페이지의 플레이어를 끌어서 원하는 자리에 놓을 수도 있어요.</p>
      <h3>색 <span class="hint" style="margin:0">안 고르면 페이지 색</span></h3>
      <div class="row"><label style="margin:0">포인트</label><input type="color" data-k="colors.accent" value="${okColor(m.colors.accent, '#ff5ea8')}"><label style="margin:0">바탕</label><input type="color" data-k="colors.bg" value="${okColor(m.colors.bg, '#ffffff')}"><label style="margin:0">글자</label><input type="color" data-k="colors.text" value="${okColor(m.colors.text, '#222222')}"><button class="btn sm" id="mcl">자동</button></div>
      <h3>앨범 커버 (앨범 카드 모양)</h3>
      <div class="row"><button class="btn sm" id="cov">${ms('image')}커버 올리기</button>${m.cover ? `<button class="btn sm" id="uncov">지우기</button>` : ''}</div>
      <h3>재생</h3>
      <label class="chk"><input type="checkbox" data-k="autoplay" ${m.autoplay ? 'checked' : ''}>첫 클릭에 자동 재생 (방문자가 화면을 처음 누를 때)</label>
      <label class="chk"><input type="checkbox" data-k="loop" ${m.loop ? 'checked' : ''}>반복 — 마지막 곡 다음엔 처음부터</label>
      <label class="chk"><input type="checkbox" data-k="shuffle" ${m.shuffle ? 'checked' : ''}>무작위 순서</label>
      <label>시작 볼륨 <b id="vv">${m.volume}%</b></label><input type="range" min="0" max="100" data-k="volume" value="${m.volume}">
      <p class="hint">브라우저 규칙상 방문자가 화면을 한 번 눌러야 소리가 나요. 아이폰은 유튜브 볼륨을 바꿀 수 없어요.</p>`;
    const $ = s => el.querySelector(s);
    $('#tadd').onclick = async () => {
      const u = safeUrl($('#tu').value); if (!u) return toast('주소를 확인해 주세요');
      if (m.tracks.length >= 30) return toast('30곡까지예요');
      const t = { src: u, title: '', artist: '' };
      if (ytId(u)) { toast('제목 가져오는 중…'); Object.assign(t, await ytTitle(u)); }
      else t.title = decodeURIComponent(u.split('/').pop().replace(/\.\w+$/, ''));
      m.tracks.push(t); commit({ now: true, music: true }); musicTab(el);
    };
    $('#tup').onclick = async () => {
      if (!ctx.be.storage) return ask({ title: 'mp3 파일 올리기는 아직 꺼져 있어요', body: '파이어베이스 Storage를 켜야 쓸 수 있어요. 대신 유튜브 링크나 mp3 주소는 바로 넣을 수 있어요.', cancel: '' });
      const f = await pickFile('audio/*'); if (!f) return; if (f.size > 10e6) return toast('10MB까지예요');
      toast('올리는 중…'); try { const u = await ctx.be.putAudio(f); m.tracks.push({ src: u, title: f.name.replace(/\.\w+$/, ''), artist: '' }); commit({ now: true, music: true }); musicTab(el); } catch { toast('올리지 못했어요'); }
    };
    $('#tclr') && ($('#tclr').onclick = async () => { if (await ask({ title: '곡을 모두 지울까요?', ok: '지우기', danger: true })) { m.tracks = []; commit({ now: true, music: true }); musicTab(el); } });
    el.querySelectorAll('.trk').forEach(r => {
      const i = +r.dataset.i;
      r.querySelectorAll('[data-t]').forEach(inp => inp.addEventListener('input', () => { m.tracks[i][inp.dataset.t] = inp.value; commit({ music: true }); }));
      r.querySelector('[data-m=up]').onclick = () => { if (i > 0) { [m.tracks[i - 1], m.tracks[i]] = [m.tracks[i], m.tracks[i - 1]]; commit({ now: true, music: true }); musicTab(el); } };
      r.querySelector('[data-m=del]').onclick = () => { m.tracks.splice(i, 1); commit({ now: true, music: true }); musicTab(el); };
    });
    $('#pst').onchange = e => { m.style = e.target.value; commit({ now: true, music: true }); };
    el.querySelectorAll('[data-pos]').forEach(g => g.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; m[g.dataset.pos] = +b.dataset.v; if (g.dataset.pos === 'posPc') m.dragPc = null; else m.dragMobile = null; commit({ now: true, music: true }); musicTab(el); });
    $('#mcl').onclick = () => { m.colors = { accent: '', bg: '', text: '' }; commit({ now: true, music: true }); musicTab(el); };
    $('#cov').onclick = async () => { const r = await upload('img', 600); if (r) { m.cover = r; commit({ now: true, music: true }); musicTab(el); } };
    $('#uncov') && ($('#uncov').onclick = () => { m.cover = ''; commit({ now: true, music: true }); musicTab(el); });
    bindInputs(el, () => d.music, (k, v) => { if (k === 'volume') { $('#vv').textContent = v + '%'; ctx.setVolume?.(v); } else ctx.onChange(d, { now: true, music: true }); });
  }

  /* ───────── 꾸미기 ───────── */
  function lookTab(el) {
    const L = d.look;
    el.innerHTML = `<h3 style="margin-top:0">자유 CSS <span class="hint" style="margin:0">${(L.css || '').length.toLocaleString()} / 100,000자</span></h3>
      <p class="hint">페이지 전체에 얹는 CSS예요. 러브링크에서 쓰던 CSS를 그대로 붙여 넣으면 돼요. 화면이 깨지면 주소 끝에 <b>?nocss=1</b>을 붙여 열면 CSS를 끄고 고칠 수 있어요.</p>
      <textarea class="code" id="css" spellcheck="false" autocapitalize="off" maxlength="100000">${esc(L.css)}</textarea>
      <div class="row" style="margin-top:6px"><select id="fx" style="flex:1">${Object.entries(FX).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select><button class="btn sm" id="fxadd">${ms('add')}효과 넣기</button></div>
      <p class="hint" style="margin-top:6px">CSS의 content에 var(--ll-time) · var(--ll-date-ko) · var(--ll-track) 처럼 쓰면 지금 시각 · 날짜 · 재생 중인 곡 이름이 들어가요.</p>
      <h3>배치</h3>${seg('layout', LAYOUTS, L.layout)}
      <h3>스킨</h3>${seg('skin', SKINS.filter(s => ['glass', 'cyber'].includes(s[0])), L.skin)}
      <h3>밝기</h3>${seg('tone', TONES, L.tone)}
      <h3>보이기</h3>
      <label class="chk"><input type="checkbox" data-k="show.pcard" ${L.show.pcard ? 'checked' : ''}>프로필 카드</label>
      <label class="chk"><input type="checkbox" data-k="show.arrows" ${L.show.arrows ? 'checked' : ''}>화살표 버튼</label>
      <label class="chk"><input type="checkbox" data-k="show.dots" ${L.show.dots ? 'checked' : ''}>점 표시</label>
      <label class="chk"><input type="checkbox" data-k="show.panel" ${L.show.panel ? 'checked' : ''}>아래 링크 창 (설명 + 열기)</label>
      <label class="chk"><input type="checkbox" data-k="show.foot" ${L.show.foot ? 'checked' : ''}>하단 문구</label>
      <h3>색</h3>
      <div class="row"><label style="margin:0">바탕</label><input type="color" data-k="colors.bg" value="${okColor(L.colors.bg, '#f6f1fb')}"><label style="margin:0">포인트</label><input type="color" data-k="colors.neon" value="${okColor(L.colors.neon, '#ff5ea8')}"><label style="margin:0">글자</label><input type="color" data-k="colors.text" value="${okColor(L.colors.text, '#2b2233')}"><button class="btn sm" id="cauto">자동</button></div>
      <h3>배경 사진</h3>
      <div class="row"><button class="btn sm" data-bg="bgPc">${ms('desktop_windows')}PC 배경</button><button class="btn sm" data-bg="bgMobile">${ms('smartphone')}폰 배경</button>${L.bgPc || L.bgMobile ? `<button class="btn sm" id="bgclr">지우기</button>` : ''}</div>
      <label>어둡게 ${L.dim}%</label><input type="range" min="0" max="80" data-k="dim" value="${L.dim}">
      <h3>링크 누를 때</h3>${seg('click', [['none', '', '없음'], ['ripple', '', '물결'], ['curtain', '', '커튼'], ['zoom', '', '카드 확대'], ['blur', '', '흐림'], ['shatter', '', '총 맞은 유리']], L.click)}
      <h3>누르면 반짝</h3>${seg('tap', [['none', '', '없음'], ['heart', '', '♥ 하트'], ['star', '', '★ 별'], ['spark', '', '✦ 반짝이'], ['shot', '', '총알 자국']], L.tap)}`;
    const $ = s => el.querySelector(s);
    let ct; $('#css').addEventListener('input', e => { L.css = e.target.value; clearTimeout(ct); ct = setTimeout(() => commit({ css: true }), 300); el.querySelector('h3 .hint').textContent = `${L.css.length.toLocaleString()} / 100,000자`; });
    $('#css').addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; t.setRangeText('  ', s, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); } });
    $('#fxadd').onclick = () => { L.css = (L.css || '') + '\n\n' + FX[$('#fx').value][1]; $('#css').value = L.css; commit({ css: true }); toast('CSS 끝에 넣었어요'); };
    $('#cauto').onclick = () => { L.colors = { bg: '', neon: '', panel: '', text: '', g1: '', g2: '', g3: '' }; commit({ now: true }); lookTab(el); };
    el.querySelectorAll('[data-bg]').forEach(b => b.onclick = async () => { const r = await upload('img', 1600); if (r) { L[b.dataset.bg] = r; commit({ now: true }); lookTab(el); } });
    $('#bgclr') && ($('#bgclr').onclick = () => { L.bgPc = L.bgMobile = ''; commit({ now: true }); lookTab(el); });
    bindSeg(el, (k, v) => { L[k] = v; ctx.onChange(d, { now: true }); });
    bindInputs(el, () => d.look, () => ctx.onChange(d, { now: true }));
  }

  /* ───────── 인포 (러브인포처럼 HTML 한 장) ───────── */
  function infoTab(el) {
    d.info ??= { on: false, url: '', name: '', size: 0, mode: 'full', bg: '#111111', title: '' };
    const I = d.info, url = ctx.pageUrl(ctx.handle) + (ctx.pageUrl('').includes('#') ? '-info' : '/info');
    el.innerHTML = `<p class="hint">러브인포처럼 HTML 파일 한 장을 그대로 보여 주는 인포 페이지예요. 링크 페이지와 따로 열려요.</p>
      <h3 style="margin-top:0">인포 주소</h3>
      <div class="row"><input type="text" value="${esc(ctx.pageUrl(ctx.handle))}/info" readonly><button class="btn sm" id="icp">${ms('link')}복사</button></div>
      <label class="chk" style="margin-top:12px"><input type="checkbox" id="ion" ${I.on ? 'checked' : ''}>인포 페이지 켜기</label>
      <h3>HTML 파일</h3>
      <div class="box">${I.url ? `<b>${esc(I.name || 'info.html')}</b> <span class="hint">${I.size ? (I.size / 1024 / 1024).toFixed(2) + 'MB' : ''}</span>` : '<span class="hint">아직 없어요</span>'}
        <div class="row" style="margin-top:8px"><button class="btn pri sm" id="iup">${ms('upload_file')}${I.url ? 'HTML 파일 바꾸기' : 'HTML 파일 올리기'}</button>${I.url ? `<button class="btn sm danger" id="idel">빼기</button>` : ''}</div>
        <p class="hint" style="margin:8px 0 0">.html 파일 하나 (20MB까지). 스크립트 · 애니메이션 · 음악 다 그대로 돌아가요.</p></div>
      <h3>보이는 방식</h3>
      ${seg('mode', [['full', 'fullscreen', '화면 전체'], ['phone', 'smartphone', '휴대폰 맞춤']], I.mode)}
      <p class="hint" style="margin-top:6px">휴대폰 맞춤: PC에서 보면 가운데에 폰 화면 크기로 나와요. 폰에서는 둘 다 화면을 꽉 채워요.</p>
      <div class="row"><label style="margin:0">바깥 배경색</label><input type="color" id="ibg" value="${okColor(I.bg, '#111111')}"></div>
      <label>탭 제목</label><input type="text" id="ititle" value="${esc(I.title)}" maxlength="60" placeholder="${esc(d.profile.name || ctx.handle)}">
      <div class="row" style="margin-top:14px"><a class="btn" href="${esc(ctx.pageUrl(ctx.handle))}/info" target="_blank" rel="noopener">${ms('open_in_new')}인포 열어 보기</a></div>`;
    const $ = s => el.querySelector(s);
    $('#icp').onclick = () => copy(ctx.pageUrl(ctx.handle) + '/info');
    $('#ion').onchange = e => { I.on = e.target.checked; commit({ now: true }); };
    $('#ititle').oninput = e => { I.title = e.target.value; commit(); };
    $('#ibg').onchange = e => { I.bg = e.target.value; commit(); };
    bindSeg(el, (k, v) => { I.mode = v; });
    $('#iup').onclick = async () => {
      const f = await pickFile('.html,.htm,text/html'); if (!f) return;
      if (f.size > 20e6) return toast('20MB까지예요');
      toast('올리는 중…');
      try { const u = await ctx.be.putHtml(f); I.url = u; I.name = f.name; I.size = f.size; I.on = true; commit({ now: true }); toast('올렸어요'); infoTab(el); }
      catch (e) { console.error(e); toast(e.message === 'nostorage' ? '파일 저장소(Storage)가 꺼져 있어요' : '올리지 못했어요'); }
    };
    $('#idel') && ($('#idel').onclick = async () => { if (await ask({ title: '인포 HTML을 뺄까요?', ok: '빼기', danger: true })) { I.url = ''; I.name = ''; I.size = 0; I.on = false; commit({ now: true }); infoTab(el); } });
  }

  /* ───────── 관리 ───────── */
  async function manageTab(el) {
    const url = ctx.pageUrl(ctx.handle);
    const admin = ctx.be.isAdmin();
    const ud = await ctx.be.userDoc().catch(() => ({}));
    const last = ud.changed?.toMillis ? ud.changed.toMillis() : (ud.changed || 0);
    const nextOk = last + 30 * 86400000;
    el.innerHTML = `<h3 style="margin-top:0">내 주소</h3>
      <div class="row"><input type="text" value="${esc(url)}" readonly><button class="btn sm" id="cp">${ms('link')}복사</button></div>
      <h3>공개 범위</h3>
      ${seg('privacy', [['public', 'public', '모두'], ['login', 'login', '로그인한 사람만'], ['password', 'lock', '비밀번호'], ['private', 'visibility_off', '나만 보기']], d.privacy)}
      ${d.privacy === 'password' ? `<label>페이지 비밀번호 (8자 이상)</label><input type="password" id="ppw" value="${esc(d.privacyPw || '')}" autocomplete="new-password">` : ''}
      <h3>러브링크에서 가져오기</h3>
      <p class="hint">러브링크 관리 → 「백업 파일 받기」(json) 나 「사진 포함 백업 (zip)」으로 받은 파일을 넣으면 자유 CSS · 음악 · 프로필 · 모양을 옮겨 와요. 링크는 고르면 같이 가져와요.</p>
      <label class="chk"><input type="checkbox" id="imlinks">링크도 같이 가져오기 (지금 링크는 지워져요)</label>
      <button class="btn" id="imp">${ms('download')}러브링크 백업 파일 넣기</button>
      <h3>백업</h3>
      <div class="row"><button class="btn sm" id="bk">${ms('download')}백업 받기</button><button class="btn sm" id="bkcopy">${ms('content_copy')}백업 내용 복사</button><button class="btn sm" id="rs">${ms('settings_backup_restore')}백업으로 되살리기</button></div>
      <h3>주소 바꾸기 <span class="hint" style="margin:0">30일에 한 번</span></h3>
      <div class="row"><input type="text" id="nh" placeholder="새 주소 (영문 소문자 · 숫자 · -)" autocapitalize="off" maxlength="20"><button class="btn sm" id="chh" ${Date.now() < nextOk ? 'disabled' : ''}>${ms('drive_file_move')}바꾸기</button></div>
      <p class="hint">${Date.now() < nextOk ? `다음 변경은 ${new Date(nextOk).toLocaleDateString('ko-KR')}부터 돼요.` : '옛 주소는 7일 동안 새 주소로 넘겨 줘요.'}</p>
      ${admin ? `<h3>트친 초대 · 초대코드</h3><p class="hint">코드를 만들어 트친에게 보내면, 트친이 러브랩에 구글로 로그인한 뒤 그 코드를 넣고 가입해요. 코드 하나에 한 사람만 쓸 수 있어요.</p>
        <button class="btn pri sm" id="mkcode">${ms('add')}초대코드 만들기</button><div id="codes" style="margin-top:8px"></div>
        <h3>막아 둘 주소</h3><p class="hint">여기 넣은 주소는 다른 사람이 만들 수 없어요 (나는 쓸 수 있어요). 쉼표나 줄바꿈으로 나눠 적어요.</p>
        <textarea id="resv" rows="3" placeholder="demon, dieter, hanya" style="width:100%;box-sizing:border-box"></textarea>
        <button class="btn sm" id="resvsave" style="margin-top:6px">${ms('block')}막기 저장</button>
        <details style="margin-top:10px"><summary class="hint" style="cursor:pointer">가입된 계정 목록 · 이메일로 직접 초대</summary>
        <div class="row" style="margin-top:8px"><input type="email" id="al" placeholder="friend@gmail.com" autocapitalize="off"><button class="btn sm" id="aladd">초대</button></div><div id="alls"></div></details>` : ''}
      <h3>내 페이지들</h3>
      <p class="hint">같은 계정으로 페이지를 여러 개 만들 수 있어요 (예: yvan · demon · dieter). 페이지마다 링크와 인포가 따로예요.</p>
      <a class="btn" href="${esc(ctx.pageUrl(''))}">${ms('add')}페이지 목록 · 새로 만들기</a>
      <h3>로그인</h3><button class="btn" id="out">${ms('logout')}로그아웃</button>
      <h3 style="color:#d0303f">페이지 삭제</h3>
      <p class="hint">지우면 되돌릴 수 없어요. 확인을 위해 내 주소를 그대로 적어 주세요.</p>
      <div class="row"><input type="text" id="delh" placeholder="${esc(ctx.handle)}" autocapitalize="off"><button class="btn sm danger" id="del">${ms('delete_forever')}페이지 삭제</button></div>`;
    const $ = s => el.querySelector(s);
    $('#cp').onclick = () => copy(url);
    bindSeg(el, async (k, v) => { d.privacy = v; if (v === 'password' && (d.privacyPw || '').length < 8) toast('페이지 비밀번호를 8자 이상 넣어 주세요'); manageTab(el); });
    $('#ppw') && $('#ppw').addEventListener('input', e => { d.privacyPw = e.target.value; if (d.privacyPw.length >= 8) commit(); });
    $('#imp').onclick = async () => {
      const f = await pickFile('.json,.zip,application/json,application/zip'); if (!f) return;
      try {
        let j, files = null, zip = null;
        if (/\.zip$/i.test(f.name) || f.type.includes('zip')) {
          toast('zip 여는 중…');
          const JSZip = await loadJSZip();
          zip = await JSZip.loadAsync(f);
          const bj = zip.file('backup.json'); if (!bj) throw new Error('nobackup');
          j = JSON.parse(await bj.async('string'));
          const fj = zip.file('files.json'); if (fj) files = JSON.parse(await fj.async('string')).files || null;
        } else j = JSON.parse(await f.text());
        if (j && j.page && !j.links) j = j.page;   // 러브링크 백업은 page 안에 들어 있어요
        let n = fromLuvlinks(j, d, $('#imlinks').checked);
        // zip 안의 사진 · 음악을 러브랩 저장소로 옮겨요 (러브링크가 닫혀도 남게)
        if (zip && files) {
          const urls = Object.keys(files); let k = 0;
          const moved = new Map();
          for (const u of urls) {
            k++; toast(`사진 옮기는 중… ${k}/${urls.length}`);
            try {
              const zf = zip.file(files[u]); if (!zf) continue;
              const blob = await zf.async('blob');
              const type = /\.png$/i.test(files[u]) ? 'image/png' : /\.gif$/i.test(files[u]) ? 'image/gif' : /\.webp$/i.test(files[u]) ? 'image/webp' : /\.(mp3|m4a|ogg|wav)$/i.test(files[u]) ? 'audio/mpeg' : 'image/jpeg';
              const file = new File([blob], files[u].split('/').pop(), { type });
              let ref;
              if (type.startsWith('audio')) { if (!ctx.be.storage) continue; ref = await ctx.be.putAudio(file); }
              else { const data = await shrinkImage(file, 1600, .86); ref = await ctx.be.putImage(data); cacheAsset(ref, data); }
              moved.set(u, ref);
            } catch (e) { console.error(e); }
          }
          const txt = JSON.stringify(n).replace(/"(https?:[^"]+)"/g, (m, u) => moved.has(u) ? JSON.stringify(moved.get(u)) : m);
          n = JSON.parse(txt);
        }
        d = n; ctx.data = d; commit({ now: true, music: true, css: true }); toast('가져왔어요'); manageTab(el);
      } catch (e) { console.error(e); toast('러브링크 백업 파일이 아닌 것 같아요'); }
    };
    const dump = () => JSON.stringify({ lovelap: 1, handle: ctx.handle, data: d }, null, 1);
    $('#bk').onclick = () => { if (!downloadText(`lovelap-${ctx.handle}.json`, dump())) copy(dump()); };
    $('#bkcopy').onclick = () => copy(dump());
    $('#rs').onclick = async () => {
      const f = await pickFile('.json,application/json'); if (!f) return;
      try { const j = JSON.parse(await f.text()); if (!j.lovelap || !j.data?.links) throw 0; d = { ...defaultPage(ctx.handle), ...j.data }; ctx.data = d; commit({ now: true, music: true, css: true }); toast('되살렸어요 — 되돌리기로 돌아갈 수 있어요'); }
      catch { toast('러브랩 백업 파일이 아니에요'); }
    };
    $('#chh').onclick = async () => {
      const n = $('#nh').value.trim().toLowerCase();
      if (!/^[a-z0-9-]{1,20}$/.test(n)) return toast('영문 소문자 · 숫자 · - 로 20자까지');
      if (!(await ask({ title: `주소를 ${n} 으로 바꿀까요?`, body: '30일 동안 다시 못 바꿔요. 옛 주소는 7일 동안 새 주소로 넘겨 줘요.', ok: '바꾸기' }))) return;
      if (!ctx.be.isAdmin() && (await ctx.be.reserved()).includes(n)) return toast('예약된 주소라 쓸 수 없어요');
      try { await ctx.be.changeHandle(ctx.handle, n); toast('바꿨어요'); ctx.onHandleChanged(n); } catch (e) { toast(e.message === 'taken' ? '이미 쓰는 주소예요' : /permission/i.test(e.code || e.message) ? '쓸 수 없는 주소예요' : '바꾸지 못했어요'); }
    };
    if (admin) {
      const paintAl = async () => { const L = await ctx.be.listAllow().catch(() => []); $('#alls').innerHTML = L.map(e => `<div class="row" style="justify-content:space-between;margin-top:6px"><span>${esc(e)}</span><button class="btn sm" data-rm="${esc(e)}">빼기</button></div>`).join('') || '<p class="hint" style="margin-top:6px">초대한 계정이 없어요.</p>'; $('#alls').querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { await ctx.be.delAllow(b.dataset.rm); paintAl(); }); };
      paintAl();
      const paintCodes = async () => {
        const L = await ctx.be.listInvites().catch(() => []);
        $('#codes').innerHTML = L.map(c => `<div class="box" style="display:flex;align-items:center;gap:8px;padding:8px 10px;margin:6px 0">
          <b style="font-family:ui-monospace,monospace;letter-spacing:.04em;flex:1">${esc(c.code)}</b>
          <span class="hint" style="margin:0">${c.usedBy ? '사용됨 · ' + esc(c.usedEmail || '') : '아직 안 씀'}</span>
          ${c.usedBy ? '' : `<button class="btn sm" data-cc="${esc(c.code)}">${ms('content_copy')}복사</button>`}
          <button class="ib" data-cd="${esc(c.code)}" aria-label="지우기">${ms('delete')}</button></div>`).join('') || '<p class="hint" style="margin:0">만든 코드가 없어요.</p>';
        $('#codes').querySelectorAll('[data-cc]').forEach(b => b.onclick = () => copy(`러브랩 초대코드: ${b.dataset.cc}\n${ctx.pageUrl('')} 에서 구글로 로그인 → 「내 페이지 만들기」 → 코드 넣기`));
        $('#codes').querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => { if (await ask({ title: `${b.dataset.cd} 코드를 지울까요?`, body: '이미 가입한 사람은 그대로예요.', ok: '지우기', danger: true })) { await ctx.be.delInvite(b.dataset.cd); paintCodes(); } });
      };
      paintCodes();
      ctx.be.reserved().then(l => { $('#resv').value = l.join(', '); });
      $('#resvsave').onclick = async () => {
        const l = [...new Set($('#resv').value.toLowerCase().split(/[\s,]+/).map(s => s.replace(/^.*\//, '')).filter(s => /^[a-z0-9-]{1,20}$/.test(s)))];
        try { await ctx.be.setReserved(l); $('#resv').value = l.join(', '); toast(`주소 ${l.length}개를 막았어요`); } catch (e) { console.error(e); toast('저장하지 못했어요'); }
      };
      $('#mkcode').onclick = async () => { try { const c = await ctx.be.makeInvite(); toast(c + ' 만들었어요'); paintCodes(); } catch (e) { console.error(e); toast('만들지 못했어요'); } };
      $('#aladd').onclick = async () => { const v = $('#al').value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return toast('이메일을 확인해 주세요'); await ctx.be.addAllow(v); $('#al').value = ''; toast('초대했어요'); paintAl(); };
    }
    $('#out').onclick = async () => { await ctx.be.logout(); location.reload(); };
    $('#del').onclick = async () => {
      if ($('#delh').value.trim() !== ctx.handle) return toast('주소를 그대로 적어 주세요');
      if (!(await ask({ title: '정말 페이지를 지울까요?', body: '링크 · 사진 · 꾸미기가 모두 사라지고 되돌릴 수 없어요.', ok: '영구 삭제', danger: true }))) return;
      await ctx.be.deletePage(ctx.handle); location.href = ctx.pageUrl('');
    };
  }

  draw();
  return {
    host: hostEl,
    setData(n) { d = n; },
    isOpen: () => open
  };
}

/* 러브링크 백업 → 러브랩 */
const POSMAP = { tl: 1, tc: 2, tr: 3, ml: 4, mc: 5, mr: 6, bl: 7, bc: 8, br: 9 };
export function fromLuvlinks(j, cur, withLinks) {
  if (!j || !Array.isArray(j.links) || !j.profile) throw new Error('not luvlinks');
  const d = clone(cur), L = d.look, P = d.profile, pr = j.profile || {};
  L.css = String(j.css || '');
  L.layout = j.layout === 'list' || j.layout === 'vertical' ? 'v' : j.layout === 'page' || j.layout === 'one' ? 'one' : 'h';
  if (['glass', 'memo', 'win98', 'terminal', 'pager', 'cyber'].includes(j.skin)) L.skin = j.skin;
  if (['auto', 'light', 'dark'].includes(j.tone)) L.tone = j.tone;
  const sh = j.show || {};
  L.show = { pcard: sh.profile !== false, arrows: sh.controls !== false, dots: sh.dots !== false, panel: sh.now !== false, foot: sh.footer !== false };
  const c = j.controls || {};
  if (c.navStyle) L.arrowStyle = c.navStyle; if (c.navIcon) L.arrowIcon = c.navIcon; if (c.dotStyle) L.dotStyle = c.dotStyle;
  if (j.font?.body) L.font = j.font.body; if (j.font?.title) L.titleFont = j.font.title;
  const col = j.colors || {};
  if (col.bg) L.colors.bg = col.bg; if (col.fg) L.colors.text = col.fg;
  if (col.bgImage) L.bgPc = col.bgImage; if (col.bgImageM) L.bgMobile = col.bgImageM;
  L.dim = +col.bgDim || 0;
  Object.assign(P, {
    name: pr.name || '', handleText: pr.handle || '', role: pr.role || '', bio: (pr.bio || '').trim(), tags: pr.tags || '',
    photo: pr.avatar || '', icon: pr.avatarIcon || P.icon, header: pr.cover || '', footer: pr.footer || '',
    bubble: pr.bub || '', tabTitle: pr.title || '', pin: pr.pin || ''
  });
  const b = j.bgm || {};
  d.music = {
    ...d.music,
    tracks: (b.tracks || []).map(t => ({ src: t.url, title: t.title || '', artist: t.artist || '' })).filter(t => t.src),
    style: PLAYERS.some(p => p[0] === b.style) ? b.style : 'pill',
    posPc: POSMAP[b.pos] || 7, posMobile: POSMAP[b.posM] || POSMAP[b.pos] || 7, dragPc: null, dragMobile: null,
    colors: { accent: b.c || '', bg: b.bgc || '', text: b.txc || '' }, cover: b.img || '',
    autoplay: b.gate !== false, loop: b.loop !== false, shuffle: !!b.shuf, volume: b.vol ?? 40
  };
  if (withLinks) {
    d.links = j.links.map(l => ({
      ...newLink(), id: l.lid || newLink().id, title: l.title || '', desc: l.desc || '', url: l.lock ? '' : (l.url || ''),
      icon: l.icon || '', color: l.tint || '', img: l.image || '', zoom: l.iz || 1, x: l.ix ?? 50, y: l.iy ?? 50, hideHost: !!l.hideUrl,
      lock: l.lock ? { pw: '', hideName: !!l.lkHide } : null
    }));
    const f = j.links.find(l => l.first); d.pinFirst = f ? (f.lid || null) : null;
  }
  return d;
}

/* 공개용 데이터 만들기 — 잠금 링크 주소는 암호로 바꾸고, 비밀번호는 빼요 */
const sealCache = new Map();
async function sealUrl(url, pw) {
  const k = url + '\u0000' + pw;
  if (!sealCache.has(k)) sealCache.set(k, await seal({ url }, pw));
  return sealCache.get(k);
}
export async function publicData(d) {
  const p = clone(d);
  delete p.privacyPw;
  for (const l of p.links) {
    if (l.lock) {
      const pw = l.lock.pw || '';
      const box = pw.length >= 8 && safeUrl(l.url) ? await sealUrl(safeUrl(l.url), pw) : null;
      l.lock = box ? { box, hideName: !!l.lock.hideName } : { box: null, hideName: !!l.lock.hideName };
      l.url = '';
    }
  }
  return p;
}

let jszipP = null;
function loadJSZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  return jszipP ??= new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; sc.onload = () => res(window.JSZip); sc.onerror = rej; document.head.appendChild(sc); });
}
