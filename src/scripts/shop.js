// Kit drawer ("Your compliance kit"), Add to Kit Builder buttons, and product search.
// There is no cart and no pricing anywhere: the brief routes every product to the Kit Builder,
// a quote request, or the trade login.
import * as store from './kit-store.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lock = (on) => window.__hzLock?.(on);
const track = (name, params) => window.hzTrack?.(name, params);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* ------------------------------------------------------------------ drawer */
function lines() {
  const out = [];
  for (const [kit, items] of Object.entries(store.kits())) {
    const group = el('li', 'kline__group');
    group.append(el('p', 'kline__kit', kit));
    const ul = el('ul', 'kline__list');
    items.forEach((i, idx) => {
      const li = el('li', 'kline');
      let pic;
      if (i.image) {
        pic = el('img', 'kline__img');
        pic.src = `${i.image}?width=140`;
        pic.alt = '';
        pic.width = 56;
        pic.height = 56;
        pic.loading = 'lazy';
      } else {
        pic = el('span', 'kline__img kline__img--none');
      }
      const body = el('div', 'kline__body');
      const t = i.handle ? el('a', 'kline__t', i.name) : el('span', 'kline__t', i.name);
      if (i.handle) t.href = `/products/${i.handle}`;
      body.append(t);
      if (i.size) body.append(el('span', 'kline__v', i.size));
      const row = el('div', 'kline__row');
      const qty = el('span', 'qty');
      const dec = el('button', '', '−');
      dec.type = 'button';
      dec.setAttribute('aria-label', `Fewer: ${i.name}`);
      dec.addEventListener('click', () => (i.qty <= 1 ? store.remove(kit, idx) : store.setQty(kit, idx, i.qty - 1)));
      const out_ = el('output', '', String(i.qty));
      const inc = el('button', '', '+');
      inc.type = 'button';
      inc.setAttribute('aria-label', `More: ${i.name}`);
      inc.addEventListener('click', () => store.setQty(kit, idx, i.qty + 1));
      qty.append(dec, out_, inc);
      const rm = el('button', 'kline__rm', 'Remove');
      rm.type = 'button';
      rm.addEventListener('click', () => store.remove(kit, idx));
      row.append(qty, rm);
      body.append(row);
      li.append(pic, body);
      ul.append(li);
    });
    group.append(ul);
    out.push(group);
  }
  return out;
}

function render() {
  const n = store.lineCount();
  $$('[data-kit-count]').forEach((b) => {
    b.textContent = String(n);
    b.hidden = n === 0;
  });
  $$('[data-kit-count-label]').forEach((b) => (b.textContent = n ? `${n} ${n === 1 ? 'item' : 'items'}` : ''));
  $$('[data-kit-lines]').forEach((ul) => ul.replaceChildren(...lines()));
  $$('[data-kit-empty]').forEach((e) => (e.hidden = n > 0));
  $$('[data-kit-foot]').forEach((e) => (e.hidden = n === 0));
}
store.onChange(render);
render();

const drawer = $('[data-kit-drawer]');
const scrim = $('[data-scrim]');
let open = false;
let lastFocus = null;
function setDrawer(on) {
  if (!drawer || on === open) return;
  open = on;
  drawer.classList.toggle('is-open', on);
  drawer.toggleAttribute('inert', !on);
  drawer.setAttribute('aria-hidden', String(!on));
  if (scrim) {
    if (on) {
      scrim.hidden = false;
      requestAnimationFrame(() => scrim.classList.add('is-on'));
    } else {
      scrim.classList.remove('is-on');
      setTimeout(() => !open && (scrim.hidden = true), 320);
    }
  }
  lock(on);
  if (on) hideToast();
  if (on) {
    lastFocus = document.activeElement;
    $('[data-kit-close]', drawer)?.focus({ preventScroll: true });
  } else lastFocus?.focus?.({ preventScroll: true });
}
$$('[data-kit-open]').forEach((b) => b.addEventListener('click', () => setDrawer(true)));
$$('[data-kit-close]').forEach((b) => b.addEventListener('click', () => setDrawer(false)));
scrim?.addEventListener('click', () => setDrawer(false));

/* ------------------------------------------------------------------- toast */
let toastTimer;
function hideToast() {
  const t = $('[data-toast]');
  if (!t || t.hidden) return;
  clearTimeout(toastTimer);
  t.classList.toggle('is-on', false);
  setTimeout(() => (t.hidden = true), 320);
}
function toast(text) {
  let t = $('[data-toast]');
  if (!t) return;
  $('[data-toast-text]', t).textContent = text;
  t.hidden = false;
  requestAnimationFrame(() => t.classList.add('is-on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove('is-on');
    setTimeout(() => (t.hidden = true), 320);
  }, 3600);
}
$('[data-toast-open]')?.addEventListener('click', (e) => {
  e.preventDefault();
  setDrawer(true);
});

/* ---------------------------------------------------- Add to Kit Builder buttons */
// <button data-add-kit data-name data-kit [data-handle data-image]> inside an optional [data-buy]
// scope that may hold a size <select data-size>, variant radios (input[data-variant]) and a
// quantity input [data-qty-input].
document.addEventListener('click', (e) => {
  const btn = e.target.closest?.('[data-add-kit]');
  if (btn) {
    const scope = btn.closest('[data-buy]') || btn.parentElement;
    const variant = $('input[data-variant]:checked', scope);
    const sizeSel = $('[data-size]', scope);
    const qtyInput = $('[data-qty-input]', scope);
    const qty = Math.max(1, Math.min(999, parseInt(qtyInput?.value || '1', 10) || 1));
    const size = variant?.dataset.vtitle || sizeSel?.value || '';
    const kit = btn.dataset.kit || 'Selected products';
    store.addItem(kit, { name: btn.dataset.name, size, handle: btn.dataset.handle || '', image: btn.dataset.image || '' }, qty);
    track('add_to_kit', { item_name: btn.dataset.name, kit });
    btn.classList.add('is-added');
    setTimeout(() => btn.classList.remove('is-added'), 1400);
    toast(`Added to your kit: ${btn.dataset.name}`);
  }
  const step = e.target.closest?.('[data-qty-step]');
  if (step) {
    const input = $('[data-qty-input]', step.closest('[data-qty]'));
    if (input) input.value = String(Math.max(1, Math.min(999, (parseInt(input.value, 10) || 1) + Number(step.dataset.qtyStep))));
  }
});

/* ------------------------------------------------------------------ search */
let index = null;
const loadIndex = () => (index ||= fetch('/search-index.json').then((r) => r.json()).catch(() => []));
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s.]/g, ' ');

async function find(q, limit) {
  const data = await loadIndex();
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits = [];
  for (const p of data) {
    const title = norm(p.t);
    const hay = `${title} ${norm(p.k || '')} ${norm(p.r || '')}`;
    if (!words.every((w) => hay.includes(w))) continue;
    let score = p.u ? 3 : 0; // pages (kits, sectors, categories) first
    for (const w of words) {
      if (title.startsWith(w)) score += 4;
      else if (title.includes(` ${w}`)) score += 3;
      else if (title.includes(w)) score += 2;
      else score += 1;
    }
    hits.push([score, p]);
  }
  hits.sort((a, b) => b[0] - a[0] || a[1].t.localeCompare(b[1].t));
  return (limit ? hits.slice(0, limit) : hits).map((h) => h[1]);
}

function resultRow(p) {
  const a = el('a', 'sres');
  a.href = p.u || `/products/${p.h}`;
  let pic;
  if (p.i) {
    pic = el('img', 'sres__img');
    pic.src = `${p.i}?width=120`;
    pic.alt = '';
    pic.width = 52;
    pic.height = 52;
    pic.loading = 'lazy';
  } else pic = el('span', 'sres__img sres__img--page');
  const mid = el('span');
  mid.append(el('span', 'sres__t', p.t));
  if (p.r) mid.append(el('span', 'sres__r', p.r));
  a.append(pic, mid);
  return a;
}

const search = $('[data-search]');
if (search) {
  const input = $('[data-search-input]', search);
  const res = $('[data-search-results]', search);
  let on = false;
  let before = null;
  const set = (v) => {
    if (v === on) return;
    on = v;
    search.classList.toggle('is-open', v);
    search.toggleAttribute('inert', !v);
    search.setAttribute('aria-hidden', String(!v));
    lock(v);
    if (v) {
      before = document.activeElement;
      loadIndex();
      setTimeout(() => input.focus({ preventScroll: true }), 60);
    } else before?.focus?.({ preventScroll: true });
  };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', () => set(true)));
  $('[data-search-close]', search)?.addEventListener('click', () => set(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      set(false);
      setDrawer(false);
    }
    if (e.key === '/' && !on && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      set(true);
    }
  });
  let seq = 0;
  input.addEventListener('input', async () => {
    const q = input.value.trim();
    const mine = ++seq;
    if (q.length < 2) return res.replaceChildren();
    const hits = await find(q, 12);
    if (mine !== seq) return;
    res.replaceChildren(...(hits.length ? hits.map(resultRow) : [el('p', 'srch__none', `Nothing matches “${q}”. Request a quote and we’ll source it.`)]));
  });
}

const pageRes = $('[data-search-page]');
if (pageRes) {
  const q = new URLSearchParams(location.search).get('q') || '';
  const field = $('[data-search-page-input]');
  if (field) field.value = q;
  const head = $('[data-search-page-count]');
  if (q.trim().length >= 2) {
    find(q).then((hits) => {
      if (head) head.textContent = `${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${q}”`;
      pageRes.replaceChildren(...hits.map(resultRow));
    });
  } else if (head) head.textContent = 'Type at least two letters to search.';
}
