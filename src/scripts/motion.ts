/*
 * Home-page motion system.
 *   - Lenis smooth/momentum scroll (locomotion)
 *   - scroll-reveal via IntersectionObserver ([data-reveal])
 *   - parallax on scroll ([data-parallax="<speed>"])
 *   - pinned horizontal gallery ([data-hscroll] > [data-hscroll-track])
 *   - count-up stats ([data-count])
 *   - draggable slider ([data-drag])
 * All effects degrade to static/instant when prefers-reduced-motion is set.
 */
import Lenis from 'lenis';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- reveal on enter ---- */
function initReveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (reduce) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  els.forEach((el) => io.observe(el));
}

/* ---- count-up ---- */
function initCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  const run = (el: HTMLElement) => {
    const raw = el.dataset.count || '';
    const m = raw.match(/^(\d+)(.*)$/);
    if (!m || reduce) {
      el.textContent = raw;
      return;
    }
    const target = parseInt(m[1], 10);
    const suffix = m[2];
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.6 },
  );
  els.forEach((el) => io.observe(el));
}

/* ---- draggable slider ---- */
function initDrag() {
  document.querySelectorAll<HTMLElement>('[data-drag]').forEach((el) => {
    let down = false;
    let startX = 0;
    let startScroll = 0;
    el.addEventListener('pointerdown', (e) => {
      down = true;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      el.scrollLeft = startScroll - (e.clientX - startX);
    });
    const up = () => {
      down = false;
      el.classList.remove('is-dragging');
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
}

/* ---- parallax + pinned horizontal gallery ---- */
function initScrollFx(getScroll: () => number) {
  const parallax = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
  const hs = Array.from(document.querySelectorAll<HTMLElement>('[data-hscroll]'));
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  // Pin only where there's room and a real pointer/desktop; else the section
  // stays a normal drag-scroll row (handled by initDrag on the track-scroll).
  const canPin = () => window.matchMedia('(min-width: 768px)').matches;

  function layout() {
    const pin = canPin();
    for (const sec of hs) {
      const track = sec.querySelector<HTMLElement>('[data-hscroll-track]');
      if (!track) continue;
      if (pin) {
        sec.classList.add('is-pinned');
        const extra = Math.max(track.scrollWidth - vw(), 0);
        sec.style.height = `${vh() + extra}px`;
      } else {
        sec.classList.remove('is-pinned');
        sec.style.height = '';
        track.style.transform = '';
      }
    }
  }
  layout();
  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);

  function frame() {
    // Parallax: shift by distance from viewport centre × speed.
    for (const el of parallax) {
      const speed = parseFloat(el.dataset.parallax || '0');
      const r = el.getBoundingClientRect();
      const centreOffset = r.top + r.height / 2 - vh() / 2;
      el.style.transform = `translate3d(0, ${(-centreOffset * speed).toFixed(1)}px, 0)`;
    }
    // Pinned horizontal gallery.
    if (!canPin()) return;
    for (const sec of hs) {
      const track = sec.querySelector<HTMLElement>('[data-hscroll-track]');
      if (!track) continue;
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - vh();
      if (total <= 0) continue;
      const p = Math.min(Math.max(-r.top / total, 0), 1);
      const dist = track.scrollWidth - vw();
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
    }
  }
  return frame;
}

function boot() {
  initReveals();
  initCounters();
  initDrag();

  if (reduce) return; // no smooth scroll / parallax under reduced motion

  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  const frame = initScrollFx(() => lenis.scroll);

  function raf(time: number) {
    lenis.raf(time);
    frame();
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Anchor links → smooth via Lenis.
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id && id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target as HTMLElement, { offset: -80 });
        }
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
