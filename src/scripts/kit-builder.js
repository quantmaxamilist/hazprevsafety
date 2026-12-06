// Kit builder logic — the same flow as the old site's builder: industry -> kit type -> build ->
// review -> details -> sent. The quote basket is the shared kit list (kit-store.js), so products
// added with "Add to Kit Builder" anywhere on the site arrive here too.
import * as store from './kit-store.js';

const root = document.querySelector('[data-kb]');
if (root) {
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const track = (n, p) => window.hzTrack?.(n, p);

  let sector = '';
  let kitType = '';
  let kitName = '';
  let started = false;

  const rows = $$('[data-row]');
  const sections = $$('[data-section]');
  const bar = $('[data-kb-bar]');

  const currentItems = () =>
    rows
      .filter((r) => !r.closest('[data-section]').hidden)
      .map((r) => ({ name: r.dataset.name, qty: Number($('[data-qty-num]', r).value), size: $('[data-size]', r)?.value || '' }))
      .filter((i) => i.qty > 0);

  function go(n) {
    $$('[data-screen]').forEach((s) => {
      const on = Number(s.dataset.screen) === n;
      s.hidden = !on;
      s.classList.toggle('is-on', on);
    });
    $$('[data-step-dot]').forEach((d) => d.classList.toggle('is-on', Number(d.dataset.stepDot) <= Math.min(n, 5)));
    if (bar) bar.hidden = n !== 3;
    const top = root.getBoundingClientRect().top + scrollY - 80;
    if (scrollY > top + 40) scrollTo({ top, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (n === 4) buildQuote();
    if (n >= 2 && !started) {
      started = true;
      track('kit_builder_start', { sector });
    }
    sync();
  }

  function sync() {
    $$('[data-need="sector"]').forEach((b) => (b.disabled = !sector));
    $$('[data-need="kit"]').forEach((b) => (b.disabled = !kitType));
    $$('[data-need="basket"]').forEach((b) => (b.disabled = store.lineCount() === 0));
    const items = currentItems();
    $$('[data-item-count]').forEach((n) => (n.textContent = String(items.length)));
    for (const sec of sections) {
      const n = $$('[data-row]', sec).filter((r) => Number($('[data-qty-num]', r).value) > 0).length;
      const badge = $('[data-section-count]', sec);
      badge.textContent = String(n);
      badge.hidden = n === 0;
    }
    const list = $('[data-sum-list]');
    if (list) {
      list.replaceChildren(
        ...items.map((i) => {
          const li = el('li');
          li.append(el('span', '', i.size ? `${i.name} [${i.size}]` : i.name), el('b', '', `× ${i.qty}`));
          return li;
        }),
      );
    }
  }

  function setQty(row, qty) {
    const out = $('[data-qty-num]', row);
    out.value = String(Math.max(0, Math.min(999, qty)));
    row.classList.toggle('is-picked', Number(out.value) > 0);
  }

  function showSections() {
    let first = true;
    for (const sec of sections) {
      const on = sec.dataset.kits.split(' ').includes(kitType);
      sec.hidden = !on;
      sec.open = on && first;
      if (on) first = false;
    }
    rows.forEach((r) => setQty(r, 0)); // a fresh kit starts from zero, as on the old builder
    $$('[data-select-all]').forEach((c) => (c.checked = false));
  }

  function pickSector(b) {
    sector = b.dataset.sector;
    $$('[data-sector]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    const pill = $('[data-sector-pill]');
    if (pill) pill.textContent = sector;
    sync();
  }
  function pickKit(b) {
    if (b.disabled) return;
    kitType = b.dataset.kit;
    kitName = b.dataset.kitName;
    $$('[data-kit]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    showSections();
    sync();
  }
  $$('[data-sector]').forEach((b) => b.addEventListener('click', () => pickSector(b)));
  $$('[data-kit]').forEach((b) => b.addEventListener('click', () => pickKit(b)));
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));

  root.addEventListener('click', (e) => {
    const q = e.target.closest?.('[data-q]');
    if (!q) return;
    const row = q.closest('[data-row]');
    if (row) {
      setQty(row, Number($('[data-qty-num]', row).value) + Number(q.dataset.q));
      sync();
    }
  });
  $$('[data-select-all]').forEach((c) =>
    c.addEventListener('change', () => {
      $$('[data-row]', c.closest('[data-section]')).forEach((r) => setQty(r, c.checked ? 1 : 0));
      sync();
    }),
  );
  $$('[data-view-quote]').forEach((b) =>
    b.addEventListener('click', () => {
      const items = currentItems();
      if (items.length) store.setItems(kitName, items);
      go(4);
    }),
  );

  /* ----- step 4: the shared kit list */
  function buildQuote() {
    const box = $('[data-quote]');
    const total = store.lineCount();
    $('[data-quote-empty]').hidden = total > 0;
    $('[data-total-bar]').hidden = total === 0;
    $('[data-basket-count]').textContent = String(total);
    const out = [];
    for (const [kit, items] of Object.entries(store.kits())) {
      const sec = el('div', 'qs');
      sec.append(el('p', 'qs__t', kit));
      items.forEach((item, idx) => {
        const r = el('div', 'qi');
        const name = el('span', '', item.name);
        if (item.size) name.append(el('small', '', item.size));
        const qty = el('span', 'qty');
        const dec = el('button', '', '−');
        dec.type = 'button';
        dec.setAttribute('aria-label', `Fewer: ${item.name}`);
        const num = el('output', '', String(item.qty));
        const inc = el('button', '', '+');
        inc.type = 'button';
        inc.setAttribute('aria-label', `More: ${item.name}`);
        dec.addEventListener('click', () => store.setQty(kit, idx, item.qty - 1));
        inc.addEventListener('click', () => store.setQty(kit, idx, item.qty + 1));
        qty.append(dec, num, inc);
        const rm = el('button', 'qi__rm', 'Remove');
        rm.type = 'button';
        rm.addEventListener('click', () => store.remove(kit, idx));
        r.append(name, qty, rm);
        sec.append(r);
      });
      out.push(sec);
    }
    box.replaceChildren(...out);
  }
  store.onChange(() => {
    if (!$('[data-screen="4"]').hidden) buildQuote();
    sync();
  });
  $('[data-another]')?.addEventListener('click', () => {
    rows.forEach((r) => setQty(r, 0));
    go(2);
  });

  /* ----- step 5 */
  const form = $('[data-quote-form]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    $('[data-hidden-sector]').value = sector;
    $('[data-hidden-kit]').value = Object.keys(store.kits()).join(', ');
    $('[data-hidden-selections]').value = store.summary();
    const done = () => {
      store.clear();
      go(6);
    };
    track('quote_submit', { source: 'kit_builder', sector });
    if (root.dataset.live === 'true') {
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then(done, done);
    } else {
      done(); // preview: nothing is sent (forms.live in src/data/site.ts)
    }
  });

  /* ----- arriving from elsewhere: ?sector=…, ?kit=…, ?view=quote */
  const q = new URLSearchParams(location.search);
  const wantSector = q.get('sector');
  const wantKit = q.get('kit');
  if (wantSector) {
    const b = $$('[data-sector]').find((x) => x.dataset.sector === wantSector);
    if (b) pickSector(b);
  }
  if (wantKit) {
    const b = $$('[data-kit]').find((x) => x.dataset.kit === wantKit);
    if (b) pickKit(b);
  }
  if (q.get('view') === 'quote' && store.lineCount() > 0) go(4);
  else if (wantKit && sector) go(3);
  else if (wantKit || wantSector) go(sector ? 2 : 1);
  sync();
}
