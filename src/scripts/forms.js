// Quote and trade-account forms. In preview (forms.live = false) nothing is sent: the success
// message shows instead. Live, they post to the same Formspree form the old Kit Builder used.
import * as store from './kit-store.js';

const track = (n, p) => window.hzTrack?.(n, p);
document.querySelectorAll('form[data-form]').forEach((form) => {
  const kind = form.dataset.form; // quote | trade
  const q = new URLSearchParams(location.search);
  const msg = form.querySelector('[data-prefill]');
  if (msg && !msg.value) {
    const lines = [];
    const kits = JSON.parse(form.dataset.kits || '{}');
    const sectors = JSON.parse(form.dataset.sectors || '{}');
    if (q.get('product')) lines.push(`Product: ${q.get('product')}`);
    if (q.get('kit')) lines.push(`Kit: ${kits[q.get('kit')] || q.get('kit')}${q.get('class') ? ` — ADR Class ${q.get('class')}` : ''}`);
    if (q.get('datasheet')) lines.push('Please include the product datasheet.');
    if (q.get('topic') === 'consultation') lines.push('I would like a free engineering consultation.');
    if (q.get('topic') === 'bess') lines.push('BESS / battery room requirements.');
    if (q.get('topic') === 'hire') lines.push('Equipment hire enquiry.');
    if (q.get('topic') === 'workwear') lines.push('Workwear & PPE enquiry.');
    if (lines.length) msg.value = lines.join('\n') + '\n\n';
    const sec = form.querySelector('[name="Sector"]');
    if (sec && q.get('sector') && sectors[q.get('sector')]) sec.value = sectors[q.get('sector')];
  }
  // the visitor's kit list rides along with a quote request
  const kitBox = form.querySelector('[data-kit-summary]');
  const kitField = form.querySelector('[name="Kit Builder list"]');
  const syncKit = () => {
    const n = store.lineCount();
    if (kitBox) {
      kitBox.hidden = n === 0;
      const out = kitBox.querySelector('[data-kit-summary-text]');
      if (out) out.textContent = store.summary().trim();
    }
    if (kitField) kitField.value = n ? store.summary() : '';
  };
  syncKit();
  store.onChange(syncKit);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const done = () => {
      form.hidden = true;
      const ok = document.querySelector(`[data-form-ok="${kind}"]`);
      if (ok) {
        ok.hidden = false;
        ok.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    };
    track(kind === 'trade' ? 'trade_application_submit' : 'quote_submit', {});
    if (form.dataset.live === 'true') {
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).then(done, done);
    } else done();
  });
});
