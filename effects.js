// 누르면 반짝 · 카드 기울기 · 커서 모양 · 커서 꾸밈
import { CURSOR_GLYPH } from './data.js';

/* 금 간 자국 SVG — r: 반지름, n: 금 갈래 수, rings: 둥근 금 줄 수 */
export function crackSvg(r, n, rings, color = '#fff') {
  const rnd = (a, b) => a + Math.random() * (b - a), P = [];
  const ang = []; for (let i = 0; i < n; i++) ang.push((i / n) * Math.PI * 2 + rnd(-.25, .25));
  // 바깥으로 뻗는 금 (꺾이며)
  ang.forEach(a => {
    let x = 0, y = 0, d = 0, s = `M0 0`; const len = r * rnd(.55, 1);
    while (d < len) { const st = rnd(r * .08, r * .18); d += st; const aa = a + rnd(-.18, .18); x = Math.cos(aa) * d; y = Math.sin(aa) * d; s += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    P.push(`<path d="${s}" stroke-width="${rnd(.6, 1.6).toFixed(2)}"/>`);
  });
  // 갈래 사이를 잇는 둥근 금
  for (let k = 1; k <= rings; k++) {
    const rr = r * (k / (rings + 1)) * rnd(.8, 1.1); let s = '';
    ang.forEach((a, i) => { if (Math.random() < .25) return; const q = rr * rnd(.85, 1.15); s += `${s && Math.random() > .3 ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)} `; });
    if (s) P.push(`<path d="${s}" stroke-width=".7" opacity=".8"/>`);
  }
  return `<svg viewBox="${-r} ${-r} ${r * 2} ${r * 2}" width="${r * 2}" height="${r * 2}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${P.join('')}</svg>`;
}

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

  // 누르면 총알 자국 (화면이 흔들리고 금 간 구멍이 남아요)
  if (look.tap === 'shot') {
    on(document, 'pointerdown', e => {
      if (e.composedPath().some(n => n.id === 'll-editor-host')) return;
      const x = e.clientX, y = e.clientY;
      const fl = document.createElement('i'); fl.className = 'll-muzzle'; fl.style.cssText = `left:${x}px;top:${y}px`;
      const h = document.createElement('i'); h.className = 'll-hole'; h.style.cssText = `left:${x}px;top:${y}px`;
      h.innerHTML = crackSvg(38, 9, 2, 'rgba(255,255,255,.85)') + '<b></b>';
      document.body.append(fl, h);
      const r = document.getElementById('ll-root'); r?.classList.remove('ll-shake'); void r?.offsetWidth; r?.classList.add('ll-shake');
      setTimeout(() => fl.remove(), 260); setTimeout(() => h.remove(), 2600);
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
