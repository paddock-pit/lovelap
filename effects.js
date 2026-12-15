// 누르면 반짝 · 카드 기울기 · 커서 모양 · 커서 꾸밈
import { CURSOR_GLYPH } from './data.js';

let off = [];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };

function cursorSvg(ch, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><text x="4" y="24" font-size="22" fill="${color}" stroke="#fff" stroke-width=".8">${ch}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 6`;
}

export function mountEffects(look, opt = {}) {
  off.forEach(f => f()); off = [];
  document.getElementById('ll-cursor-css')?.remove();
  const color = look.cursorColor || getComputedStyle(document.documentElement).getPropertyValue('--neon').trim() || '#ff5ea8';

  // 커서 모양
  if (look.cursor !== 'default') {
    const s = document.createElement('style'); s.id = 'll-cursor-css';
    const c = look.cursor === 'custom' ? (opt.img?.(look.cursorImg) ? `url("${opt.img(look.cursorImg)}") 6 6` : '') : cursorSvg(CURSOR_GLYPH[look.cursor] || '★', color);
    if (c) s.textContent = `@media (hover:hover){html,body,body *{cursor:${c},auto!important}a,button,.card,a *,button *{cursor:${c},pointer!important}}`;
    document.head.appendChild(s);
  }
  if (reduce()) return;

  // 누르면 반짝
  const G = { heart: '♥', star: '★', spark: '✦' };
  if (look.tap !== 'none' && G[look.tap]) {
    on(document, 'pointerdown', e => {
      if (e.composedPath().some(n => n.id === 'll-editor-host')) return;
      for (let i = 0; i < 6; i++) {
        const p = document.createElement('i'); p.className = 'll-pop'; p.textContent = G[look.tap];
        const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 34;
        p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;color:${color}`;
        document.body.appendChild(p); setTimeout(() => p.remove(), 800);
      }
    });
  }

  // 커서 꾸밈
  const T = { spark: '✦', dust: '·', heart: '♥', bubble: '○', petal: '❀', snow: '❄' };
  if (look.trail !== 'none' && T[look.trail] && matchMedia('(hover:hover)').matches) {
    let last = 0;
    on(document, 'pointermove', e => {
      const n = performance.now(); if (n - last < 40) return; last = n;
      const p = document.createElement('i'); p.className = 'll-trail tr-' + look.trail; p.textContent = T[look.trail];
      p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;color:${color}`;
      document.body.appendChild(p); setTimeout(() => p.remove(), 900);
    });
  }

  // 카드 기울기 · 홀로그램
  if (look.tilt !== 'none') {
    const card = () => document.querySelector('.pcard.tilt');
    const apply = (x, y) => { const c = card(); if (!c) return; c.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg'); c.style.setProperty('--lx', (50 + x * 50) + '%'); c.style.setProperty('--ly', (50 + y * 50) + '%'); };
    on(document, 'pointermove', e => {
      const c = card(); if (!c) return; const r = c.getBoundingClientRect();
      apply(Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)), Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height)));
    });
    const ori = e => { if (e.gamma == null) return; apply(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 40) / 30))); };
    if (window.DeviceOrientationEvent) {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        on(document, 'click', async e => { if (!e.target.closest?.('.pcard.tilt')) return; try { if (await DeviceOrientationEvent.requestPermission() === 'granted') on(window, 'deviceorientation', ori); } catch { } }, { once: true });
      } else on(window, 'deviceorientation', ori);
    }
  }
}
