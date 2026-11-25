// Kit builder logic — the same flow as the old site's builder: industry -> kit type -> build ->
// review -> details -> sent. The basket is grouped by kit, so several kits can go in one quote.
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

  let sector = '';
  let kitType = '';
  let kitName = '';
  /** { [kitName]: [{ name, qty, size }] } */
  const basket = {};
  let screen = 1;

  const rows = $$('[data-row]');
  const sections = $$('[data-section]');
  const bar = $('[data-kb-bar]');

  const basketCount = () => Object.values(basket).reduce((n, items) => n + items.length, 0);
  const currentItems = () =>
    rows
      .filter((r) => !r.closest('[data-section]').hidden)
      .map((r) => ({ name: r.dataset.name, qty: Number($('[data-qty-num]', r).value), size: $('[data-size]', r)?.value || '' }))
      .filter((i) => i.qty > 0);

  function go(n) {
    screen = n;
    $$('[data-screen]').forEach((s) => {
      const on = Number(s.dataset.screen) === n;
      s.hidden = !on;
      s.classList.toggle('is-on', on);
    });
    $$('[data-step-dot]').forEach((d) => d.classList.toggle('is-on', Number(d.dataset.stepDot) <= Math.min(n, 5)));
    if (bar) bar.hidden = n !== 3;
    const top = root.getBoundingClientRect().top + scrollY;
    if (scrollY > top + 40) scrollTo({ top, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (n === 4) buildQuote();
    sync();
  }

  function sync() {
    $$('[data-need="sector"]').forEach((b) => (b.disabled = !sector));
    $$('[data-need="kit"]').forEach((b) => (b.disabled = !kitType));
    $$('[data-need="basket"]').forEach((b) => (b.disabled = basketCount() === 0));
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
      sec.open = on && first; // the first relevant section starts open
      if (on) first = false;
    }
    rows.forEach((r) => setQty(r, 0)); // a fresh kit starts from zero, as on the old builder
    $$('[data-select-all]').forEach((c) => (c.checked = false));
  }

  /* ----- step 1 + 2 choices */
  $$('[data-sector]').forEach((b) =>
    b.addEventListener('click', () => {
      sector = b.dataset.sector;
      $$('[data-sector]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      const pill = $('[data-sector-pill]');
      if (pill) pill.textContent = sector;
      sync();
    }),
  );
  $$('[data-kit]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.disabled) return;
      kitType = b.dataset.kit;
      kitName = b.dataset.kitName;
      $$('[data-kit]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      showSections();
      sync();
    }),
  );
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));

  /* ----- step 3 */
  root.addEventListener('click', (e) => {
    const q = e.target.closest?.('[data-q]');
    if (q) {
      const row = q.closest('[data-row]');
      if (row) {
        setQty(row, Number($('[data-qty-num]', row).value) + Number(q.dataset.q));
        sync();
      }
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
      if (items.length) {
        basket[kitName] ||= [];
        for (const item of items) {
          const found = basket[kitName].find((x) => x.name === item.name && x.size === item.size);
          if (found) found.qty = item.qty;
          else basket[kitName].push({ ...item });
        }
      }
      go(4);
    }),
  );

  /* ----- step 4 */
  function buildQuote() {
    const box = $('[data-quote]');
    const total = basketCount();
    $('[data-quote-empty]').hidden = total > 0;
    $('[data-total-bar]').hidden = total === 0;
    $('[data-basket-count]').textContent = String(total);
    const out = [];
    for (const [kit, items] of Object.entries(basket)) {
      if (!items.length) continue;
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
        const change = (d) => {
          item.qty = Math.max(1, Math.min(999, item.qty + d));
          num.value = String(item.qty);
        };
        dec.addEventListener('click', () => change(-1));
        inc.addEventListener('click', () => change(1));
        qty.append(dec, num, inc);
        const rm = el('button', 'qi__rm', 'Remove');
        rm.type = 'button';
        rm.addEventListener('click', () => {
          basket[kit].splice(idx, 1);
          buildQuote();
          sync();
        });
        r.append(name, qty, rm);
        sec.append(r);
      });
      out.push(sec);
    }
    box.replaceChildren(...out);
  }
  $('[data-another]')?.addEventListener('click', () => {
    rows.forEach((r) => setQty(r, 0));
    go(2);
  });

  /* ----- step 5 */
  const summary = () => {
    const lines = [];
    for (const [kit, items] of Object.entries(basket)) {
      lines.push(`\n== ${kit} ==`);
      for (const i of items) lines.push(`${i.name}${i.size ? ` [${i.size}]` : ''} × ${i.qty}`);
    }
    return lines.length ? lines.join('\n') : 'No products selected';
  };
  const form = $('[data-quote-form]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    $('[data-hidden-sector]').value = sector;
    $('[data-hidden-kit]').value = Object.keys(basket).join(', ');
    $('[data-hidden-selections]').value = summary();
    const done = () => go(6);
    if (root.dataset.live === 'true') {
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then(done, done);
    } else {
      done(); // demo mode: nothing is sent (see forms.live in src/data/site.ts)
    }
  });

  /* ----- arriving with ?sector=… from the home page */
  const wanted = new URLSearchParams(location.search).get('sector');
  if (wanted) {
    const b = $$('[data-sector]').find((x) => x.dataset.sector === wanted);
    if (b) {
      b.click();
      go(2);
    }
  }
  sync();
}
