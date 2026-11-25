// Site-wide behaviour: smooth scroll, header, menus, reveals, page transitions, cursor.
import Lenis from 'lenis';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------------------------------------------------------------- smooth scroll */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}
let locks = 0;
/** Stop/resume page scroll while an overlay is open. Every close path must call lock(false). */
export function lock(on) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  root.classList.toggle('is-locked', locked);
  document.body.style.overflow = locked ? 'hidden' : '';
  if (lenis) locked ? lenis.stop() : lenis.start();
}
if (import.meta.env.DEV) window.__hz = { lenis };
window.__hzLock = lock;

/* ----------------------------------------------------------------------- header */
const onScroll = () => root.classList.toggle('is-scrolled', window.scrollY > 24);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

const mega = $('[data-mega]');
if (mega) {
  const trigger = $('[data-mega-trigger]', mega);
  let t;
  const set = (open) => {
    clearTimeout(t);
    mega.classList.toggle('is-open', open);
    root.classList.toggle('mega-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  };
  mega.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && set(true));
  mega.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') t = setTimeout(() => set(false), 140);
  });
  mega.addEventListener('focusin', () => set(true));
  mega.addEventListener('focusout', (e) => !mega.contains(e.relatedTarget) && set(false));
  // touch on a wide screen: first tap opens the panel, second tap follows the link
  trigger.addEventListener('click', (e) => {
    if (!fine && !mega.classList.contains('is-open')) {
      e.preventDefault();
      set(true);
    }
  });
  addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  document.addEventListener('pointerdown', (e) => !mega.contains(e.target) && set(false));
}

/* ------------------------------------------------------------------ mobile menu */
const menu = $('[data-menu]');
if (menu) {
  const openBtn = $('[data-menu-open]');
  let isOpen = false;
  const set = (open) => {
    if (open === isOpen) return;
    isOpen = open;
    menu.classList.toggle('is-open', open);
    menu.toggleAttribute('inert', !open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn?.setAttribute('aria-expanded', String(open));
    lock(open);
    if (open) $('[data-menu-close]', menu)?.focus({ preventScroll: true });
    else openBtn?.focus({ preventScroll: true });
  };
  openBtn?.addEventListener('click', () => set(true));
  $('[data-menu-close]', menu)?.addEventListener('click', () => set(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  matchMedia('(min-width: 1181px)').addEventListener('change', (e) => e.matches && set(false));
}

/* ---------------------------------------------------------------------- reveals */
const reveals = $$('[data-reveal]');
// stagger siblings that sit in the same group
$$('[data-reveal-group]').forEach((g) => $$(':scope > [data-reveal], :scope > * > [data-reveal]', g).forEach((el, i) => el.style.setProperty('--i', String(Math.min(i, 8)))));
if (reveals.length) {
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
    );
    reveals.forEach((el) => io.observe(el));
    // sweep: a very fast scroll must never leave content hidden above the fold
    let st;
    addEventListener(
      'scroll',
      () => {
        clearTimeout(st);
        st = setTimeout(() => {
          const h = innerHeight;
          for (const el of reveals) {
            if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < h) el.classList.add('is-in');
          }
        }, 120);
      },
      { passive: true },
    );
  }
}

/* ----------------------------------------------------- videos play only in view */
const vids = $$('video[data-inview]');
if (vids.length && 'IntersectionObserver' in window) {
  const vio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting && !reduce) v.play().catch(() => {});
        else v.pause();
      }
    },
    { threshold: 0.15 },
  );
  vids.forEach((v) => vio.observe(v));
}

/* ------------------------------------------------------------- page transitions */
const pt = $('[data-pt]');
const revealPage = () => {
  if (!pt) return;
  pt.classList.remove('is-covering', 'is-out');
  pt.classList.add('is-in');
  setTimeout(() => pt.classList.remove('is-in'), 460);
};
// never wait on fonts, video or WebGL: reveal as soon as this module runs
requestAnimationFrame(revealPage);
addEventListener('pageshow', (e) => e.persisted && revealPage());

document.addEventListener('click', (e) => {
  if (!pt || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href]');
  if (!a || a.target || a.hasAttribute('download') || a.dataset.noPt !== undefined) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash link
  if (/\.(pdf|jpg|png|mp4|zip)$/i.test(url.pathname)) return;
  e.preventDefault();
  pt.classList.remove('is-in', 'is-covering');
  pt.classList.add('is-out');
  setTimeout(() => (location.href = url.href), 300);
});

/* ----------------------------------------------------------------------- cursor */
const cursor = $('[data-cursor]');
if (cursor && fine && !reduce) {
  const ring = $('.cursor__ring', cursor);
  const dot = $('.cursor__dot', cursor);
  let x = -100,
    y = -100,
    rx = -100,
    ry = -100,
    running = false,
    idle;
  const tick = () => {
    rx += (x - rx) * 0.22;
    ry += (y - ry) * 0.22;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) requestAnimationFrame(tick);
    else running = false;
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (!cursor.classList.contains('is-on')) {
        rx = x;
        ry = y;
        cursor.classList.add('is-on');
      }
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
      clearTimeout(idle);
    },
    { passive: true },
  );
  document.addEventListener('pointerover', (e) => {
    cursor.classList.toggle('is-link', !!e.target.closest?.('a, button, [role="button"], label, summary, input, select, textarea, [data-cursor-link]'));
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
}

/* ------------------------------------------------------------------- count-ups */
// The real number is always in the markup; the animation only runs on top of it.
if (!reduce && 'IntersectionObserver' in window) {
  const cio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        cio.unobserve(e.target);
        const el = e.target;
        const end = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - t0) / 900);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.6 },
  );
  $$('[data-count]').forEach((el) => cio.observe(el));
}
