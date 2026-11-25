// Cart (kept in the browser, checked out on HAZPREV's Shopify store) and product search.
import { company } from '../data/site';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lock = (on) => window.__hzLock?.(on);
const gbp = (n) => '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/* ------------------------------------------------------------------------ cart */
const KEY = 'hazprev-cart-v1';
let items = [];
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (Array.isArray(saved)) items = saved.filter((i) => i && /^\d+$/.test(String(i.id)) && i.qty > 0);
} catch {}

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
};
const count = () => items.reduce((n, i) => n + i.qty, 0);
const subtotal = () => items.reduce((n, i) => n + i.qty * i.price, 0);
// Shopify cart permalink: opens the store's checkout with these variants and quantities.
const checkoutUrl = () => `${company.shopOrigin}/cart/${items.map((i) => `${i.id}:${i.qty}`).join(',')}`;

function line(i) {
  const li = el('li', 'cline');
  li.dataset.id = i.id;
  let pic;
  if (i.image) {
    pic = el('img', 'cline__img');
    pic.src = `${i.image}?width=160`;
    pic.alt = '';
    pic.width = 76;
    pic.height = 76;
    pic.loading = 'lazy';
  } else {
    pic = el('span', 'cline__img');
  }
  const body = el('div');
  const t = el('a', 'cline__t', i.title);
  t.href = `/products/${i.handle}`;
  body.append(t);
  if (i.variant) body.append(el('p', 'cline__v', i.variant));
  const row = el('div', 'cline__row');
  const qty = el('span', 'qty');
  const dec = el('button', '', '−');
  dec.type = 'button';
  dec.dataset.dec = '';
  dec.setAttribute('aria-label', 'Decrease quantity');
  const out = el('output', '', String(i.qty));
  const inc = el('button', '', '+');
  inc.type = 'button';
  inc.dataset.inc = '';
  inc.setAttribute('aria-label', 'Increase quantity');
  qty.append(dec, out, inc);
  const right = el('span');
  right.append(el('span', 'cline__p', gbp(i.price * i.qty)));
  const rm = el('button', 'cline__rm', 'Remove');
  rm.type = 'button';
  rm.dataset.rm = '';
  right.append(rm);
  row.append(qty, right);
  body.append(row);
  li.append(pic, body);
  return li;
}

function render() {
  const n = count();
  $$('[data-cart-count]').forEach((b) => {
    b.textContent = String(n);
    b.hidden = n === 0;
  });
  $$('[data-cart-count-label]').forEach((b) => (b.textContent = n ? `${n} ${n === 1 ? 'item' : 'items'}` : ''));
  $$('[data-cart-lines]').forEach((ul) => ul.replaceChildren(...items.map(line)));
  $$('[data-cart-empty]').forEach((e) => (e.hidden = n > 0));
  $$('[data-cart-foot]').forEach((e) => (e.hidden = n === 0));
  $$('[data-cart-subtotal]').forEach((e) => (e.textContent = gbp(subtotal())));
  $$('[data-cart-checkout]').forEach((a) => (a.href = n ? checkoutUrl() : '/cart'));
}

function add(item, qty = 1) {
  const found = items.find((i) => i.id === item.id);
  if (found) found.qty = Math.min(999, found.qty + qty);
  else items.push({ ...item, qty: Math.min(999, qty) });
  save();
  render();
}
function change(id, delta) {
  const i = items.find((x) => x.id === id);
  if (!i) return;
  i.qty += delta;
  if (i.qty <= 0) items = items.filter((x) => x.id !== id);
  save();
  render();
}

document.addEventListener('click', (e) => {
  const lineEl = e.target.closest?.('.cline');
  if (lineEl) {
    const id = lineEl.dataset.id;
    if (e.target.closest('[data-inc]')) change(id, 1);
    else if (e.target.closest('[data-dec]')) change(id, -1);
    else if (e.target.closest('[data-rm]')) change(id, -9999);
  }
  const addBtn = e.target.closest?.('[data-add]');
  if (addBtn) {
    const scope = addBtn.closest('[data-buy]') || addBtn;
    const picked = $('input[data-variant]:checked', scope);
    const src = picked || addBtn;
    const qtyInput = $('[data-qty-input]', scope);
    const qty = Math.max(1, Math.min(999, parseInt(qtyInput?.value || '1', 10) || 1));
    add(
      {
        id: src.dataset.id,
        handle: addBtn.dataset.handle,
        title: addBtn.dataset.title,
        variant: src.dataset.vtitle || '',
        price: Number(src.dataset.price),
        image: addBtn.dataset.image || '',
      },
      qty,
    );
    openCart();
  }
  const step = e.target.closest?.('[data-qty-step]');
  if (step) {
    const input = $('[data-qty-input]', step.closest('[data-qty]'));
    if (input) input.value = String(Math.max(1, Math.min(999, (parseInt(input.value, 10) || 1) + Number(step.dataset.qtyStep))));
  }
});

const cart = $('[data-cart]');
const scrim = $('[data-scrim]');
let cartOpen = false;
let lastFocus = null;
function setCart(open) {
  if (!cart || open === cartOpen) return;
  cartOpen = open;
  cart.classList.toggle('is-open', open);
  cart.toggleAttribute('inert', !open);
  cart.setAttribute('aria-hidden', String(!open));
  if (scrim) {
    if (open) {
      scrim.hidden = false;
      requestAnimationFrame(() => scrim.classList.add('is-on'));
    } else {
      scrim.classList.remove('is-on');
      setTimeout(() => !cartOpen && (scrim.hidden = true), 320);
    }
  }
  lock(open);
  if (open) {
    lastFocus = document.activeElement;
    $('[data-cart-close]', cart)?.focus({ preventScroll: true });
  } else lastFocus?.focus?.({ preventScroll: true });
}
const openCart = () => setCart(true);
$$('[data-cart-open]').forEach((b) => b.addEventListener('click', openCart));
$$('[data-cart-close]').forEach((b) => b.addEventListener('click', () => setCart(false)));
scrim?.addEventListener('click', () => setCart(false));
addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  try {
    items = JSON.parse(e.newValue || '[]');
  } catch {
    items = [];
  }
  render();
});
render();

/* ---------------------------------------------------------------------- search */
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
    let score = 0;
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
  a.href = `/products/${p.h}`;
  let pic;
  if (p.i) {
    pic = el('img', 'sres__img');
    pic.src = `${p.i}?width=120`;
    pic.alt = '';
    pic.width = 56;
    pic.height = 56;
    pic.loading = 'lazy';
  } else pic = el('span', 'sres__img');
  const mid = el('span');
  mid.append(el('span', 'sres__t', p.t));
  if (p.r) mid.append(el('span', 'sres__r', p.r));
  a.append(pic, mid, el('span', 'sres__p', p.p));
  return a;
}

const search = $('[data-search]');
if (search) {
  const input = $('[data-search-input]', search);
  const res = $('[data-search-results]', search);
  let open = false;
  let before = null;
  const set = (on) => {
    if (on === open) return;
    open = on;
    search.classList.toggle('is-open', on);
    search.toggleAttribute('inert', !on);
    search.setAttribute('aria-hidden', String(!on));
    lock(on);
    if (on) {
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
      setCart(false);
    }
    if (e.key === '/' && !open && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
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
    res.replaceChildren(...(hits.length ? hits.map(resultRow) : [el('p', 'srch__none', `No products match “${q}”.`)]));
  });
}

// /search page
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
  } else if (head) head.textContent = 'Type at least two letters to search the range.';
}
