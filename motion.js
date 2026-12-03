// SAI motion system. One grammar, several voices:
//   - Masks open (clip-path) rather than things fading in: content arrives "from in between".
//   - Stepped easing (steps) is reserved for brand-module moments (preview swaps, menu cells).
//   - Exponential ease-out for arrivals, ease-in for exits, ease-none only for scrubbed scroll.
// Everything initialises per route inside one gsap.context and is reverted on route change,
// so ScrollTriggers, listeners and the canvas never duplicate or leak.

import { createGrid } from './grid.js';

export const MOTION = {
  ease: { out: 'expo.out', soft: 'power3.out', in: 'power3.in', move: 'power2.inOut', pop: 'back.out(1.6)' },
  dur: { micro: 0.16, ui: 0.32, hero: 0.7, cine: 1.1 },
  stagger: { chars: 0.028, words: 0.05, lines: 0.09, list: 0.06 }
};

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
let ctx = null;
let cleanups = [];
let registered = false;

const hasGsap = () => typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const motionAllowed = () => !reduce.matches && hasGsap();

reduce.addEventListener('change', () => root.classList.toggle('motion', motionAllowed()));

/* ---------- Text splitting (accessible: the element keeps a label, pieces are hidden) ---------- */

// The readable text stays in the DOM as a visually hidden copy; the animated pieces are hidden
// from assistive technology. Decorative children (the amber cell) are kept.
const escapeText = value => value.replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]);
function rebuild(el, piecesHtml) {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  const extras = [...el.children].filter(child => child.classList.contains('amber-cell'));
  el.innerHTML = '<span class="visually-hidden">' + escapeText(text) + '</span><span class="split" aria-hidden="true">' + piecesHtml(text) + '</span>';
  const split = el.querySelector('.split');
  extras.forEach(extra => split.appendChild(extra));
  el.dataset.splitDone = '1';
}

function splitWords(el) {
  if (!el.dataset.splitDone) {
    rebuild(el, text => text.split(' ').map(word => '<span class="word-mask"><span class="word-inner">' + escapeText(word) + '</span></span>').join(' '));
  }
  return [...el.querySelectorAll('.word-inner')];
}

function splitChars(el) {
  if (!el.dataset.splitDone) {
    rebuild(el, text => text.split(' ').map(word => '<span class="word">' + [...word].map(ch => '<span class="char">' + escapeText(ch) + '</span>').join('') + '</span>').join(' '));
  }
  return [...el.querySelectorAll('.char')];
}

// Lines: words are grouped by their rendered top offset, then each line gets a mask.
function splitLines(el) {
  const words = splitWords(el);
  const lines = [];
  let top = null;
  words.forEach(word => {
    const t = word.parentElement.offsetTop;
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(word);
  });
  return lines;
}

/* ---------- Route init / teardown ---------- */

export function teardownMotion() {
  cleanups.forEach(fn => { try { fn(); } catch { /* element already gone */ } });
  cleanups = [];
  if (ctx) { ctx.revert(); ctx = null; }
}

export function initMotion(route, scope, { first = false } = {}) {
  if (!motionAllowed()) {
    root.classList.remove('motion');
    // Still give the hero its static archive field.
    const canvas = scope.querySelector('.hero-canvas');
    if (canvas) { const grid = createGrid(canvas, { reduced: true }); cleanups.push(() => grid.destroy()); }
    return;
  }
  root.classList.add('motion');
  const { gsap, ScrollTrigger } = window;
  if (!registered) { gsap.registerPlugin(ScrollTrigger); registered = true; }

  ctx = gsap.context(() => {
    const mm = gsap.matchMedia();
    cleanups.push(() => mm.revert());

    if (route === 'home') homeMotion(scope, mm, first);
    piecesMotion(scope);
    curtainMotion(scope);
    pageHeadMotion(scope);
    revealMotion(scope);
    maskMotion(scope);
    explorerMotion(scope, mm);
    articleMotion(scope);
  }, scope);

  // Fonts change line breaks: refresh once they are ready.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- Opening experience (first visit of the session, home only) ---------- */

function intro(onDone) {
  let seen = false;
  try { seen = sessionStorage.getItem('sai-intro') === '1'; sessionStorage.setItem('sai-intro', '1'); } catch { seen = true; }
  if (seen) { onDone(0); return; }
  const { gsap } = window;
  const logo = document.querySelector('.site-header .logo').cloneNode(true);
  const layer = document.createElement('div');
  layer.className = 'intro';
  layer.setAttribute('aria-hidden', 'true');
  layer.appendChild(logo);
  document.body.appendChild(layer);
  const a = logo.querySelector('.logo-a'), b = logo.querySelector('.logo-b');
  const word = logo.querySelectorAll('.logo-word, .logo-ent');
  // The two halves of the mark arrive from opposite sides and meet: the brand's "in between".
  gsap.timeline({ onComplete: () => layer.remove() })
    .set(layer, { clipPath: 'inset(0% 0% 0% 0%)' })
    .from(a, { x: 60, y: -60, opacity: 0, duration: 0.6, ease: MOTION.ease.out }, 0)
    .from(b, { x: -60, y: 60, opacity: 0, duration: 0.6, ease: MOTION.ease.out }, 0.06)
    .from(word, { opacity: 0, x: -12, duration: 0.45, ease: MOTION.ease.soft, stagger: 0.06 }, 0.3)
    .to(layer, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut' }, 0.95)
    .add(() => onDone(0.1), 0.95);
}

/* ---------- Home ---------- */

function homeMotion(scope, mm, first) {
  const { gsap, ScrollTrigger } = window;
  const hero = scope.querySelector('.hero');
  if (!hero) return;

  const canvas = hero.querySelector('.hero-canvas');
  const grid = createGrid(canvas);
  cleanups.push(() => grid.destroy());

  const lineA = hero.querySelector('.hero-line--a');
  const lineB = hero.querySelector('.hero-line--b');
  const win = hero.querySelector('.hero-window');
  const img = win.querySelector('svg');
  const heroModules = img ? img.querySelectorAll('.m') : [];
  const foot = hero.querySelectorAll('.hero-cta > *, .hero-index a');

  // Entrance: each slogan line rises out of its own mask, from opposite sides.
  const charsA = splitChars(lineA);
  const charsB = splitChars(lineB);
  gsap.set(hero.querySelectorAll('.hero-line'), { overflow: 'clip' });
  const enter = () => {
    const tl = gsap.timeline({ defaults: { ease: MOTION.ease.out } });
    tl.from(canvas, { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
      .from(charsA, { yPercent: 105, duration: 1, stagger: MOTION.stagger.chars }, 0.1)
      .from(charsB, { yPercent: -105, duration: 1, stagger: { each: MOTION.stagger.chars, from: 'end' } }, 0.22)
      .from(hero.querySelector('.hero-line--b .amber-cell'), { scale: 0, duration: 0.5, ease: MOTION.ease.pop }, 0.9)
      .from(foot, { y: 18, opacity: 0, duration: 0.8, stagger: 0.05, ease: MOTION.ease.soft }, 0.55);
    return tl;
  };
  const entrance = gsap.timeline({ paused: true });
  entrance.add(enter());
  if (first) intro(delay => gsap.delayedCall(delay, () => entrance.play()));
  else entrance.play();

  // Scroll: the two lines move apart and the gap between them opens onto the image.
  mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)' }, context => {
    const { desktop } = context.conditions;
    const gap = () => win.offsetHeight / 2;
    // The lines start stacked and nudged toward each other, then part on a diagonal.
    const drift = () => (desktop ? window.innerWidth * 0.06 : 0);
    gsap.set(lineA, { y: () => gap(), x: () => drift() });
    gsap.set(lineB, { y: () => -gap(), x: () => -drift() });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: () => '+=' + (desktop ? window.innerHeight * 1.6 : window.innerHeight * 0.9),
        scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true
      }
    });
    tl.to(lineA, { y: 0, x: 0, ease: 'none' }, 0)
      .to(lineB, { y: 0, x: 0, ease: 'none' }, 0)
      .to(hero.querySelector('.hero-foot'), { opacity: 0, y: 30, ease: 'none', duration: 0.25 }, 0)
      .to([lineA, lineB], { scale: desktop ? 0.92 : 1, transformOrigin: '50% 50%', ease: 'none', duration: 0.3 }, 0.7)
      .fromTo(win, { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
      .fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none' }, 0)
      // while the gap is a hairline it reads as a stone rule; the photograph arrives as it widens
      .fromTo(img, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.12 }, 0.02)
      // the archive tiles pop into the widening gap one by one
      // fromTo, not from: invalidateOnRefresh would otherwise re-read scale 0 as the end state
      .fromTo(heroModules, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, ease: 'back.out(2)', duration: 0.25, stagger: { amount: 0.45, from: 'center' } }, 0.05)
      .to(canvas, { opacity: 0.35, ease: 'none' }, 0);
    return () => gsap.set([lineA, lineB, win, img, canvas, hero.querySelector('.hero-foot')], { clearProps: 'all' });
  });

  // Headline ticker: moves with the reader's scroll, never on its own.
  const ticker = scope.querySelector('.ticker-track');
  if (ticker) {
    gsap.fromTo(ticker, { xPercent: 0 }, {
      xPercent: -50, ease: 'none',
      scrollTrigger: { trigger: ticker.closest('.ticker'), start: 'top bottom', end: () => '+=' + document.documentElement.scrollHeight * 0.5, scrub: 0.6, invalidateOnRefresh: true }
    });
  }

  // Statement: words ink from stone to forest as the reader reaches them.
  const statement = scope.querySelector('.statement-text[data-ink]');
  if (statement) {
    const words = splitWords(statement);
    gsap.fromTo(words, { color: '#cdc9bc', yPercent: 18 }, {
      color: '#242D25', yPercent: 0, ease: 'none', stagger: 0.08,
      scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 45%', scrub: 0.4 }
    });
  }

  // Method: the three questions arrive as a sequence, each glyph drawing its cells.
  const items = scope.querySelectorAll('.method-item');
  if (items.length) {
    gsap.from(items, {
      y: 40, opacity: 0, duration: 0.9, ease: MOTION.ease.out, stagger: 0.12,
      scrollTrigger: { trigger: items[0], start: 'top 85%', once: true }
    });
    items.forEach(item => {
      gsap.from(item.querySelectorAll('.module rect'), {
        scale: 0, transformOrigin: '0% 100%', duration: 0.42, ease: 'steps(3)', stagger: 0.09,
        scrollTrigger: { trigger: item, start: 'top 85%', once: true }
      });
    });
  }

  // Through time: a controlled horizontal passage on wide screens; native swipe on small ones.
  const eras = scope.querySelector('.eras');
  if (eras) {
    mm.add('(min-width: 900px)', () => {
      const wrap = eras.querySelector('.eras-track-wrap');
      const track = eras.querySelector('.eras-track');
      eras.classList.add('is-pinned');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'center center', end: () => '+=' + distance(), pin: eras, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      eras.querySelectorAll('.era').forEach(era => {
        gsap.from(era.querySelector('.era-icon'), {
          rotate: -6, scale: 0.86, opacity: 0.4, ease: 'none',
          scrollTrigger: { trigger: era, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true }
        });
      });
      eras.querySelectorAll('.era-gap .module rect').forEach(rect => {
        gsap.from(rect, {
          scale: 0, transformOrigin: '0% 100%', ease: 'steps(3)', duration: 0.3,
          scrollTrigger: { trigger: rect.closest('.era-gap'), containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none reverse' }
        });
      });
      return () => { eras.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'all' }); };
    });
  }

  // Weekly: cover photograph drifts against the contents list.
  const weeklyImg = scope.querySelector('.weekly-media img');
  if (weeklyImg) {
    gsap.fromTo(weeklyImg, { yPercent: -8 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: weeklyImg.closest('.weekly'), start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  // Footer tag: the two lines close the page by meeting, a mirror of the hero.
  const tag = document.querySelector('.footer-tag');
  if (tag) {
    gsap.fromTo(tag, { letterSpacing: '0.02em' }, {
      letterSpacing: '-0.035em', ease: 'none',
      scrollTrigger: { trigger: tag, start: 'top bottom', end: 'bottom 70%', scrub: true }
    });
  }

  ScrollTrigger.refresh();
}

/* ---------- Pieces (stories and campaigns) ---------- */

// Media open from a seam (alternating direction), the image settles from a slow zoom,
// and the text follows. While scrolling past, the media drifts for depth.
function piecesMotion(scope) {
  const { gsap } = window;
  scope.querySelectorAll('[data-piece]').forEach((piece, i) => {
    const media = piece.querySelector('.piece-media');
    const art = media.firstElementChild;
    const from = ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 100%)', 'inset(0% 100% 0% 0%)'][i % 3];
    const tl = gsap.timeline({ scrollTrigger: { trigger: piece, start: 'top 85%', once: true } });
    tl.fromTo(media, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
      .from(art, { scale: 1.35, duration: 2, ease: MOTION.ease.out, clearProps: 'transform' }, 0) // hands hover back to CSS
      .from(piece.querySelectorAll('.piece-body > *'), { y: 32, opacity: 0, duration: 0.9, ease: MOTION.ease.soft, stagger: 0.08 }, 0.5);
    const drawn = media.querySelector('svg');
    if (drawn) { const a = assemble(drawn); if (a) tl.add(a, 0.35); }
    gsap.fromTo(media, { yPercent: 3 }, {
      yPercent: -3, ease: 'none',
      scrollTrigger: { trigger: piece, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
}

/* ---------- Field curtains ---------- */

// Dark and olive fields widen into the full frame as they arrive: the page opens between sections.
function curtainMotion(scope) {
  const { gsap } = window;
  scope.querySelectorAll('.field[data-theme="dark"]:not(.hero):not(.page-head), .field[data-theme="olive"]:not(.ticker)').forEach(field => {
    gsap.fromTo(field, { clipPath: 'inset(0% 5% 0% 5%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: field, start: 'top bottom', end: 'top 35%', scrub: true }
    });
  });
}

/* ---------- Page heads: each kind of heading speaks differently ---------- */

function pageHeadMotion(scope) {
  const { gsap } = window;
  const head = scope.querySelector('.page-head, .article-head');
  if (!head) return;
  const title = head.querySelector('[data-split]');
  if (!title) return;
  const kind = title.dataset.split;
  const crumbs = head.querySelector('.crumbs, .meta-top');
  const tl = gsap.timeline({ defaults: { ease: MOTION.ease.out }, delay: 0.05 });
  if (crumbs) tl.from(crumbs, { opacity: 0, y: 10, duration: 0.6 }, 0);
  if (kind === 'chars') {
    // Section pages: characters assemble one by one, each section with its own direction.
    const chars = splitChars(title);
    gsap.set(title.querySelectorAll('.word'), { overflow: 'clip', verticalAlign: 'top' });
    const cat = head.dataset.cat;
    const from = {
      worlds: { yPercent: 100, stagger: { each: 0.045, from: 'center' } },
      craft: { yPercent: 100, stagger: { each: 0.035, from: 'start' }, ease: 'steps(4)' },
      play: { yPercent: -110, stagger: { each: 0.04, from: 'random' }, ease: MOTION.ease.pop },
      industry: { yPercent: 100, stagger: { each: 0.03, from: 'start' } },
      culture: { yPercent: 100, stagger: { each: 0.05, from: 'edges' } }
    }[cat] || { yPercent: 100, stagger: { each: 0.035 } };
    tl.from(chars, { duration: 0.9, ...from }, 0.05);
  } else {
    // Other pages and articles: words rise through masks, quick enough to read immediately.
    const words = splitWords(title);
    tl.from(words, { yPercent: 108, duration: 0.85, stagger: MOTION.stagger.words }, 0.05);
  }
  tl.from(head.querySelectorAll('[data-reveal]'), { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, ease: MOTION.ease.soft }, 0.3);
  const covers = head.querySelectorAll('.covers li');
  if (covers.length) tl.from(covers, { opacity: 0, x: -10, duration: 0.5, stagger: 0.035, ease: MOTION.ease.soft }, 0.45);
}

/* ---------- Generic reveals ---------- */

function revealMotion(scope) {
  const { gsap, ScrollTrigger } = window;
  // Section headings: line by line from their masks.
  scope.querySelectorAll('[data-split="lines"]').forEach(heading => {
    if (heading.closest('.page-head')) return;
    const lines = splitLines(heading);
    lines.forEach(line => gsap.set(line.map(word => word.parentElement), { overflow: 'clip', verticalAlign: 'top' }));
    gsap.from(lines.flat(), {
      yPercent: 110, duration: 1, ease: MOTION.ease.out,
      stagger: index => lines.findIndex(line => line.includes(lines.flat()[index])) * MOTION.stagger.lines,
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true }
    });
  });
  // Lists and blocks outside page heads.
  ScrollTrigger.batch(scope.querySelectorAll('[data-reveal]:not(.page-head [data-reveal]):not(.article-head [data-reveal])'), {
    start: 'top 90%', once: true,
    onEnter: batch => gsap.from(batch, { y: 28, opacity: 0, duration: 0.8, ease: MOTION.ease.soft, stagger: MOTION.stagger.list })
  });
  // Index rows: a rule draws, then the row content settles.
  ScrollTrigger.batch(scope.querySelectorAll('[data-row]'), {
    start: 'top 92%', once: true,
    onEnter: batch => gsap.from(batch, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.9, ease: 'expo.inOut', stagger: 0.08 })
  });
}

// Illustrations assemble: their modules scale in from scattered points, like cells settling into a grid.
export function assemble(svg, { delay = 0, amount = 0.9 } = {}) {
  const modules = svg?.querySelectorAll('.m');
  if (!modules?.length || !motionAllowed()) return null;
  // scale only: some modules carry their own opacity as part of the drawing
  return window.gsap.fromTo(modules, { scale: 0, transformOrigin: '50% 50%' }, {
    scale: 1, duration: 0.55, delay,
    ease: 'back.out(1.8)', stagger: { amount, from: 'random' }
  });
}

function maskMotion(scope) {
  const { gsap } = window;
  scope.querySelectorAll('[data-mask]').forEach(el => {
    const media = el.querySelector('img, svg');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' });
    if (media) tl.from(media, { scale: 1.12, duration: 1.6, ease: MOTION.ease.out }, 0);
    if (media?.tagName.toLowerCase() === 'svg') { const a = assemble(media); if (a) tl.add(a, 0.3); }
  });
}

/* ---------- Category explorer ---------- */

// Each section's name answers the pointer in its own voice.
const voices = {
  worlds: chars => window.gsap.timeline().to(chars, { letterSpacing: '0.05em', duration: 0.6, ease: MOTION.ease.out }),
  craft: chars => window.gsap.timeline().fromTo(chars, { fontWeight: 300 }, { fontWeight: 860, duration: 0.5, ease: 'steps(5)', stagger: 0.03 }),
  play: chars => window.gsap.timeline().to(chars, { yPercent: -18, duration: 0.22, ease: 'power2.out', stagger: 0.035, yoyo: true, repeat: 1 }),
  industry: chars => window.gsap.timeline()
    .to(chars, { yPercent: -100, duration: 0.22, ease: MOTION.ease.in, stagger: 0.025 })
    .set(chars, { yPercent: 100 })
    .to(chars, { yPercent: 0, duration: 0.4, ease: MOTION.ease.out, stagger: 0.025 }),
  culture: chars => window.gsap.timeline().to(chars, { fontWeight: 820, duration: 0.3, ease: 'power2.out', stagger: { each: 0.05, from: 'center' }, yoyo: true, repeat: 1 })
};

function explorerMotion(scope, mm) {
  const { gsap, ScrollTrigger } = window;
  scope.querySelectorAll('.explorer').forEach(explorer => {
    const rowsEls = [...explorer.querySelectorAll('.cat-row')];
    const previews = [...explorer.querySelectorAll('[data-preview]')];
    const texts = [...explorer.querySelectorAll('[data-preview-text]')];
    let active = rowsEls[0]?.dataset.cat;
    const voiced = new Map();

    rowsEls.forEach(rowEl => {
      const name = rowEl.querySelector('[data-cat-name]');
      const chars = splitChars(name);
      name.querySelectorAll('.word').forEach(word => { word.style.overflow = 'clip'; word.style.verticalAlign = 'top'; });
      voiced.set(rowEl.dataset.cat, { chars, tl: null });
    });

    const speak = cat => {
      const entry = voiced.get(cat);
      if (!entry || !voices[cat]) return;
      if (entry.tl) { entry.tl.progress(1).kill(); gsap.set(entry.chars, { clearProps: 'letterSpacing,fontWeight,transform' }); }
      entry.tl = voices[cat](entry.chars);
    };
    // Return a name to rest: stop its voice first so a running timeline can't re-apply its end state.
    const quiet = cat => {
      const entry = voiced.get(cat);
      if (!entry) return;
      if (entry.tl) { entry.tl.kill(); entry.tl = null; }
      gsap.to(entry.chars, {
        letterSpacing: '0em', fontWeight: 520, yPercent: 0, duration: 0.4, ease: MOTION.ease.out, overwrite: true,
        onComplete: () => gsap.set(entry.chars, { clearProps: 'letterSpacing,fontWeight,transform' })
      });
    };

    const setActive = (cat, voice = true) => {
      if (!cat || cat === active) return;
      const prev = active;
      active = cat;
      rowsEls.forEach(rowEl => rowEl.classList.toggle('is-active', rowEl.dataset.cat === cat));
      quiet(prev);
      if (voice) speak(cat);
      const incoming = previews.find(img => img.dataset.preview === cat);
      const outgoing = previews.find(img => img.dataset.preview === prev);
      if (incoming) {
        previews.forEach(img => { img.style.zIndex = img === incoming ? 2 : img === outgoing ? 1 : 0; });
        incoming.classList.add('is-current');
        gsap.killTweensOf(incoming);
        // Stepped wipe: the brand's three-cell rhythm, rising from the base.
        gsap.fromTo(incoming, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.1 }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'steps(6)',
          onComplete: () => { if (outgoing && outgoing !== incoming && active !== prev) outgoing.classList.remove('is-current'); }
        });
        gsap.to(incoming, { scale: 1, duration: 1.1, ease: MOTION.ease.out });
        assemble(incoming.querySelector('svg'), { amount: 0.5 });
      }
      texts.forEach(text => { text.hidden = text.dataset.previewText !== cat; });
      const shown = texts.find(text => !text.hidden);
      if (shown) gsap.from(shown.children, { y: 12, opacity: 0, duration: 0.5, stagger: 0.05, ease: MOTION.ease.soft });
    };
    rowsEls[0]?.classList.add('is-active');

    rowsEls.forEach(rowEl => {
      const linkEl = rowEl.querySelector('.cat-link');
      let lastSpoke = 0;
      const onEnter = () => {
        const cat = rowEl.dataset.cat;
        if (cat !== active) { setActive(cat); lastSpoke = performance.now(); return; }
        const now = performance.now();
        if (now - lastSpoke > 700) { lastSpoke = now; speak(cat); }
      };
      linkEl.addEventListener('pointerenter', onEnter);
      linkEl.addEventListener('focus', onEnter);
      cleanups.push(() => { linkEl.removeEventListener('pointerenter', onEnter); linkEl.removeEventListener('focus', onEnter); });
    });

    // Scroll also drives the index: the row crossing the reading line becomes active.
    rowsEls.forEach(rowEl => {
      ScrollTrigger.create({
        trigger: rowEl, start: 'top 55%', end: 'bottom 55%',
        onEnter: () => setActive(rowEl.dataset.cat),
        onEnterBack: () => setActive(rowEl.dataset.cat)
      });
    });

    // Small screens: inline images open as their rows reach the middle.
    mm.add('(max-width: 1023px)', () => {
      rowsEls.forEach(rowEl => {
        const inline = rowEl.querySelector('.cat-inline');
        gsap.fromTo(inline, { clipPath: 'inset(0% 0% 100% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: rowEl, start: 'top 85%', end: 'top 45%', scrub: true }
        });
      });
    });

    gsap.from(rowsEls, {
      opacity: 0, y: 30, duration: 0.9, stagger: MOTION.stagger.list, ease: MOTION.ease.out,
      scrollTrigger: { trigger: explorer, start: 'top 80%', once: true }
    });
  });
}

/* ---------- Article reading ---------- */

function articleMotion(scope) {
  const { gsap } = window;
  const frame = scope.querySelector('.article-figure .frame');
  if (frame) {
    gsap.fromTo(frame, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: 0.25 });
    const img = frame.querySelector('img, svg');
    if (img) gsap.from(img, { scale: 1.15, duration: 1.8, ease: MOTION.ease.out, delay: 0.25 });
  }
  const bar = scope.querySelector('.progress-bar');
  const headCell = scope.querySelector('.progress-head');
  const prose = scope.querySelector('.prose');
  if (bar && prose) {
    // Progress: an olive line, with the amber cell marking where you are between start and end.
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: prose, start: 'top 60%', end: 'bottom bottom', scrub: true } });
    gsap.to(headCell, { left: '100%', ease: 'none', scrollTrigger: { trigger: prose, start: 'top 60%', end: 'bottom bottom', scrub: true } });
  }
}

/* ---------- Mobile menu ---------- */

export function animateMenu(menu, open, done) {
  const items = menu.querySelectorAll('.menu-sections li, .menu-pages li, .menu-foot');
  if (!motionAllowed()) {
    menu.hidden = !open;
    menu.classList.toggle('is-open', open);
    done?.();
    return;
  }
  const { gsap } = window;
  gsap.killTweensOf([menu, items]);
  if (open) {
    menu.hidden = false;
    menu.classList.add('is-open');
    gsap.timeline({ onComplete: done })
      .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'expo.inOut' })
      .from(items, { yPercent: 60, opacity: 0, duration: 0.6, stagger: 0.045, ease: MOTION.ease.out }, 0.2);
  } else {
    gsap.timeline({ onComplete: () => { menu.hidden = true; menu.classList.remove('is-open'); gsap.set(items, { clearProps: 'all' }); done?.(); } })
      .to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.38, ease: 'expo.in' });
  }
}
