// 작은 도구들

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clone = o => JSON.parse(JSON.stringify(o));
export const okColor = (c, d = '') => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : d;
export const ms = (name, cls = '') => `<span class="ms ${cls}">${esc(name)}</span>`;
export const host = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return ''; } };
export const safeUrl = u => {
  u = String(u || '').trim();
  if (!u) return '';
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return 'https://' + u;
  return '';
};

export function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2000);
}

export function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

export const store = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } },
  sget(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, v); } catch { } }
};

/* ── 암호 (비밀번호로 잠근 링크 · 페이지) ── */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function keyFrom(pw, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(obj, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(pw, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return { s: b64(salt), i: b64(iv), c: b64(ct) };
}
export async function unseal(box, pw) {
  const key = await keyFrom(pw, unb64(box.s));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.i) }, key, unb64(box.c));
  return JSON.parse(new TextDecoder().decode(pt));
}

/* ── 사진 줄이기 ── */
export function readFile(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
}
export async function shrinkImage(file, max = 1600, q = .82) {
  if (/gif|svg/.test(file.type)) return readFile(file);
  const url = await readFile(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let out = c.toDataURL('image/webp', q);
  if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
  return out;
}
export function pickFile(accept) {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept;
    i.onchange = () => res(i.files[0] || null); i.click();
  });
}

export function downloadText(name, text, type = 'application/json') {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    return true;
  } catch { return false; }
}
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('복사했어요'); return true; }
  catch { toast('복사를 못 했어요'); return false; }
}

/* ── 직접 만든 확인 창 (alert·confirm 대신) ── */
export function ask({ title, body = '', input = null, ok = '확인', cancel = '취소', danger = false }) {
  return new Promise(res => {
    const w = document.createElement('div');
    w.className = 'll-modal';
    w.innerHTML = `<div class="ll-modal-in" role="dialog" aria-modal="true">
      <b class="ll-modal-t">${esc(title)}</b>${body ? `<p>${body}</p>` : ''}
      ${input ? `<input class="ll-in" type="${input.type || 'text'}" placeholder="${esc(input.ph || '')}" value="${esc(input.value || '')}" autocomplete="off">` : ''}
      <div class="ll-modal-b">${cancel ? `<button class="ll-btn" data-x>${esc(cancel)}</button>` : ''}<button class="ll-btn ${danger ? 'danger' : 'pri'}" data-ok>${esc(ok)}</button></div></div>`;
    document.body.appendChild(w);
    const inp = w.querySelector('input');
    (inp || w.querySelector('[data-ok]')).focus();
    const done = v => { w.remove(); res(v); };
    w.querySelector('[data-ok]').onclick = () => done(input ? inp.value : true);
    w.querySelector('[data-x]')?.addEventListener('click', () => done(null));
    w.addEventListener('keydown', e => { if (e.key === 'Escape') done(null); if (e.key === 'Enter' && inp) done(inp.value); });
    w.addEventListener('click', e => { if (e.target === w) done(null); });
  });
}

export const todayKey = (d = new Date()) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
