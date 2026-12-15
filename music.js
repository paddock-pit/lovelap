// 배경 음악 플레이어 (유튜브 · mp3)
import { esc, okColor } from './util.js';

let ytReady = null;
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise(res => {
    if (window.YT?.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => res(null); document.head.appendChild(s);
  });
  return ytReady;
}
export const ytId = u => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1] || '';

let current = null;
export function mountMusic(m, opt = {}) {
  current?.destroy();
  current = null;
  if (!m?.tracks?.length) return null;
  const mobile = () => innerWidth < 768;
  let order = m.tracks.map((_, i) => i);
  if (m.shuffle) order.sort(() => Math.random() - .5);
  let k = 0, playing = false, yt = null, ytBox = null;
  const audio = new Audio(); audio.preload = 'none';
  const el = document.createElement('div');
  el.id = 'bgm';
  const pos = () => (mobile() ? m.posMobile : m.posPc) || 7;
  const drag = () => mobile() ? m.dragMobile : m.dragPc;
  const cover = opt.img?.(m.cover) || '';
  el.innerHTML = `<span class="bgm-disc">${cover ? `<img src="${esc(cover)}" alt="">` : '<i>♪</i>'}</span>
    <span class="bgm-side"><span class="bgm-i"><b></b><span class="bgm-a"></span></span></span>
    <span class="bgm-eq" aria-hidden="true"><i></i><i></i><i></i></span>
    <button class="bgm-btn" type="button" aria-label="재생"><span>▶</span></button>
    <svg class="bgm-ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" pathLength="100"/></svg>
    <span class="bgm-bar"><i></i></span>`;
  const place = () => {
    el.className = `bgm st-${m.style} pos-${pos()}${playing ? ' on' : ''}${opt.editing ? ' editable' : ''}`;
    const dr = drag();
    if (dr && m.style !== 'bar') { el.style.left = dr.x + '%'; el.style.top = dr.y + '%'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.classList.add('dragged'); }
    else { el.style.left = el.style.top = el.style.right = el.style.bottom = ''; }
  };
  const c = m.colors || {};
  if (okColor(c.accent)) el.style.setProperty('--ma', c.accent);
  if (okColor(c.bg)) el.style.setProperty('--mb', c.bg);
  if (okColor(c.text)) el.style.setProperty('--mt', c.text);
  document.body.appendChild(el);
  place();

  const tr = () => m.tracks[order[k]];
  const show = () => {
    const t = tr();
    el.querySelector('.bgm-i b').textContent = t.title || '제목 없음';
    el.querySelector('.bgm-a').textContent = t.artist || '';
    el.querySelector('.bgm-btn span').textContent = playing ? '❚❚' : '▶';
    el.querySelector('.bgm-btn').setAttribute('aria-label', playing ? '멈춤' : '재생');
    document.documentElement.style.setProperty('--ll-track', `"${String(t.title || '').replace(/"/g, '')}"`);
    el.classList.toggle('on', playing); el.classList.toggle('yt', !!ytId(t.src));
  };
  const vol = Math.max(0, Math.min(100, m.volume ?? 40));
  async function start() {
    const t = tr(); const id = ytId(t.src);
    audio.pause();
    if (id) {
      const YT = await loadYT(); if (!YT) return;
      if (!ytBox) { ytBox = document.createElement('div'); ytBox.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none'; ytBox.innerHTML = '<div id="ll-yt"></div>'; document.body.appendChild(ytBox); }
      if (!yt) {
        yt = await new Promise(res => {
          const p = new YT.Player('ll-yt', { width: 1, height: 1, videoId: id, playerVars: { autoplay: 1, playsinline: 1 }, events: {
            onReady: e => { e.target.setVolume(vol); e.target.playVideo(); res(p); },
            onStateChange: e => { if (e.data === 0) next(); }
          } });
        });
      } else { yt.loadVideoById(id); yt.setVolume(vol); }
    } else {
      yt?.pauseVideo?.();
      audio.src = t.src; audio.volume = vol / 100;
      try { await audio.play(); } catch { playing = false; show(); return; }
    }
    playing = true; show();
  }
  function pause() { audio.pause(); yt?.pauseVideo?.(); playing = false; show(); }
  function next() {
    if (k + 1 >= order.length) { if (!m.loop) { pause(); return; } k = 0; } else k++;
    start();
  }
  audio.addEventListener('ended', next);
  audio.addEventListener('timeupdate', () => { if (audio.duration) el.style.setProperty('--prog', audio.currentTime / audio.duration); });
  const ytProg = setInterval(() => { try { if (yt && playing) el.style.setProperty('--prog', yt.getCurrentTime() / yt.getDuration()); } catch { } }, 1000);

  el.querySelector('.bgm-btn').addEventListener('click', e => { e.stopPropagation(); playing ? pause() : (yt && ytId(tr().src) ? (yt.playVideo(), playing = true, show()) : start()); });
  el.addEventListener('click', e => { if (!e.target.closest('.bgm-btn') && !el.dataset.dragged && m.style !== 'album') el.querySelector('.bgm-btn').click(); });

  // 첫 클릭에 자동 재생
  const first = e => { if (e.target.closest?.('#bgm') || e.composedPath?.().some(n => n.id === 'll-editor-host')) return; removeEventListener('pointerdown', first, true); if (!playing) start(); };
  if (m.autoplay && !opt.editing) addEventListener('pointerdown', first, true);

  // 편집 중에는 끌어서 자리 옮기기
  if (opt.editing) {
    let sx, sy, ox, oy, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('.bgm-btn')) return;
      const r = el.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; moved = false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (sx == null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true; el.dataset.dragged = '1';
      el.style.left = Math.max(0, Math.min(innerWidth - el.offsetWidth, ox + dx)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - el.offsetHeight, oy + dy)) + 'px';
      el.style.right = el.style.bottom = 'auto'; el.classList.add('dragged');
    });
    el.addEventListener('pointerup', () => {
      if (moved) {
        const r = el.getBoundingClientRect();
        opt.onDrag?.(mobile() ? 'mobile' : 'pc', { x: +(r.left / innerWidth * 100).toFixed(2), y: +(r.top / innerHeight * 100).toFixed(2) });
        setTimeout(() => delete el.dataset.dragged, 50);
      }
      sx = null;
    });
  }
  const onResize = () => place();
  addEventListener('resize', onResize);
  show();

  current = {
    el,
    setVolume(v) { audio.volume = v / 100; yt?.setVolume?.(v); },
    destroy() { pause(); clearInterval(ytProg); removeEventListener('pointerdown', first, true); removeEventListener('resize', onResize); el.remove(); ytBox?.remove(); try { yt?.destroy?.(); } catch { } }
  };
  return current;
}

export async function ytTitle(url) {
  try { const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent(url)); const j = await r.json(); return { title: j.title || '', artist: j.author_name || '' }; }
  catch { return { title: '', artist: '' }; }
}
