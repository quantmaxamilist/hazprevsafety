// The visitor's compliance kit: one list shared by product pages, workwear items and the
// Kit Builder. Grouped by kit name, the same shape the old builder sent in its quote.
// { kits: { [kitName]: [{ name, size, qty, handle, image }] } }
const KEY = 'hazprev-kit-v1';
const EVT = 'hz-kit-change';

function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (s && typeof s === 'object' && s.kits && typeof s.kits === 'object') {
      for (const k of Object.keys(s.kits)) {
        if (!Array.isArray(s.kits[k])) delete s.kits[k];
        else s.kits[k] = s.kits[k].filter((i) => i && typeof i.name === 'string' && i.qty > 0);
        if (s.kits[k] && !s.kits[k].length) delete s.kits[k];
      }
      return s;
    }
  } catch {}
  return { kits: {} };
}
let state = read();
function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  dispatchEvent(new CustomEvent(EVT));
}
const same = (a, b) => a.name === b.name && (a.size || '') === (b.size || '');

export const kits = () => state.kits;
export const lineCount = () => Object.values(state.kits).reduce((n, a) => n + a.length, 0);

/** Add one item (product pages, workwear lists): increases the quantity if it is already there. */
export function addItem(kit, item, qty = 1) {
  const list = (state.kits[kit] ||= []);
  const found = list.find((x) => same(x, item));
  if (found) found.qty = Math.min(999, found.qty + qty);
  else list.push({ name: item.name, size: item.size || '', qty: Math.min(999, Math.max(1, qty)), handle: item.handle || '', image: item.image || '' });
  write();
}
/** Kit Builder screen 3: the quantities on screen replace what was saved for that kit. */
export function setItems(kit, items) {
  const list = (state.kits[kit] ||= []);
  for (const it of items) {
    const found = list.find((x) => same(x, it));
    if (found) found.qty = it.qty;
    else list.push({ name: it.name, size: it.size || '', qty: it.qty, handle: '', image: '' });
  }
  if (!list.length) delete state.kits[kit];
  write();
}
export function setQty(kit, idx, qty) {
  const l = state.kits[kit];
  if (!l || !l[idx]) return;
  l[idx].qty = Math.max(1, Math.min(999, qty));
  write();
}
export function remove(kit, idx) {
  const l = state.kits[kit];
  if (!l) return;
  l.splice(idx, 1);
  if (!l.length) delete state.kits[kit];
  write();
}
export function clear() {
  state = { kits: {} };
  write();
}
/** Plain-text list for the quote email — same format the old Kit Builder sent. */
export function summary() {
  const lines = [];
  for (const [kit, items] of Object.entries(state.kits)) {
    lines.push(`\n== ${kit} ==`);
    for (const i of items) lines.push(`${i.name}${i.size ? ` [${i.size}]` : ''} × ${i.qty}`);
  }
  return lines.length ? lines.join('\n') : 'No products selected';
}
export function onChange(fn) {
  addEventListener(EVT, fn);
  addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = read();
      fn();
    }
  });
}
