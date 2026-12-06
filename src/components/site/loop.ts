/**
 * Continuous loop for a CSS scroll-snap row (home hero, photo carousels,
 * lightboxes, the product photo row on a phone).
 *
 * The browser's own scrolling moves the row (smooth, at the screen's full frame
 * rate, with the phone's own fling). For the loop, hidden copies of the slides sit
 * at each end: room for about HEADROOM slides of swipes in each direction. When the
 * row rests (no finger on it), it moves back by whole sets of slides to the real
 * slides. A copy and its real slide look the same, so this move cannot be seen,
 * and a swipe never has to wait for it.
 * Copies are not headings and cannot be reached by screen readers or Tab.
 *
 *   const row = loop(track, { onChange: (index) => ... });
 *   row.go(1); row.jump(3); row.index();
 */
export interface Loop {
  /** Move by one slide (-1 = previous, 1 = next); quick presses add up */
  go(step: -1 | 1): void;
  /** Show a slide at once, with no animation (index from 0) */
  jump(index: number): void;
  /** The real slide shown now (index from 0) */
  index(): number;
}

interface Options {
  /** Called when a different real slide shows (index from 0) */
  onChange?: (index: number) => void;
  /** 'center' for a row with snap-center slides */
  align?: 'start' | 'center';
  /** Classes for the copies, for example to hide them where the row is a grid */
  copyClass?: string;
}

/** Slides of room at each end (fast swipes with no rest between them) */
const HEADROOM = 15;

export function loop(track: HTMLElement, { onChange, align = 'start', copyClass }: Options = {}): Loop {
  const slides = [...track.children] as HTMLElement[];
  const count = slides.length;
  if (count < 2) return { go: () => {}, jump: () => {}, index: () => 0 };

  const copy = (slide: HTMLElement) => {
    const clone = slide.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('h1, h2, h3').forEach((h) => {
      const p = document.createElement('p');
      p.className = h.className;
      p.innerHTML = h.innerHTML;
      h.replaceWith(p);
    });
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    clone.querySelectorAll('img').forEach((img) => {
      img.loading = 'lazy';
      img.removeAttribute('fetchpriority');
    });
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    if (copyClass) clone.classList.add(...copyClass.split(' '));
    return clone;
  };
  const sets = Math.ceil(HEADROOM / count);
  const copies = () => Array.from({ length: sets }, () => slides.map(copy)).flat();
  track.prepend(...copies());
  track.append(...copies());
  const all = [...track.children] as HTMLElement[];

  const first = sets * count; // position of the first real slide
  const real = (p: number) => (((p - first) % count) + count) % count;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let position = first; // the slide shown now
  let target = first; // where the arrows are taking the row
  let animating = false; // an arrow animation is running
  let touching = false; // a finger is on the row

  // The scroll position that shows slide p
  const left = (p: number) => {
    const slide = all[p].getBoundingClientRect();
    const offset = track.scrollLeft + slide.left - track.getBoundingClientRect().left;
    return align === 'center' ? offset - (track.clientWidth - slide.width) / 2 : offset;
  };
  const instant = (x: number) => track.scrollTo({ left: x, behavior: 'instant' });
  const at = () => first + (track.scrollLeft - left(first)) / (left(first + 1) - left(first) || 1); // e.g. 3.6

  // Snap is off while the arrows animate, so a press during an animation goes on from where the row is
  const snap = (on: boolean) => (track.style.scrollSnapType = on ? '' : 'none');

  // At rest on a slide: move back to the real slides (whole sets, so it cannot be seen).
  // `stopped`: the row has not moved for a moment (an arrow animation that stopped part way ends here).
  const rest = (stopped = false) => {
    if (touching || !track.clientWidth) return;
    const now = at();
    const p = Math.round(now);
    const onSlide = Math.abs(now - p) < 0.02;
    if (animating) {
      if ((p !== target || !onSlide) && !stopped) return; // the arrows are still on the way
      animating = false;
      snap(true); // a row that stopped between two slides now snaps (and comes back here)
    }
    if (!onSlide) return; // between two slides: the snap still moves it
    const shift = first + real(p) - p;
    if (shift) instant(track.scrollLeft + (left(p + shift) - left(p)));
    target = p + shift;
  };
  // 'scrollend' comes when the row has stopped and no finger is on it. A short wait after the
  // last movement or finger lift covers browsers without it, and a 'scrollend' sent too early.
  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => rest(true), 150);
  };
  track.addEventListener('scrollend', () => rest());

  track.addEventListener(
    'scroll',
    () => {
      if (!track.clientWidth) return; // hidden (a closed lightbox)
      const p = Math.round(at());
      if (real(p) !== real(position)) onChange?.(real(p));
      position = p;
      later();
    },
    { passive: true },
  );

  // A finger, trackpad or wheel on the row takes over from the arrows
  const takeOver = () => {
    animating = false;
    snap(true);
  };
  track.addEventListener(
    'touchstart',
    () => {
      touching = true;
      takeOver();
    },
    { passive: true },
  );
  track.addEventListener('wheel', takeOver, { passive: true });
  const lift = () => {
    touching = false;
    later();
  };
  track.addEventListener('touchend', lift, { passive: true });
  track.addEventListener('touchcancel', lift, { passive: true });

  // Keep the slide in place when the width changes (not when a phone's address bar moves)
  let rowWidth = track.clientWidth;
  window.addEventListener('resize', () => {
    if (track.clientWidth === rowWidth) return;
    rowWidth = track.clientWidth;
    takeOver();
    if (rowWidth) instant(left(position));
  });

  instant(left(first));

  return {
    go(step) {
      if (touching) return; // a finger on the row (for example the home autoplay while it rests there)
      if (!animating) target = Math.round(at());
      animating = true;
      snap(false);
      target = Math.max(0, Math.min(all.length - 1, target + step));
      // Reduced motion: change slides at once
      track.scrollTo({ left: left(target), behavior: reduced ? 'instant' : 'smooth' });
      if (reduced) rest();
    },
    jump(index) {
      takeOver();
      position = target = first + index;
      instant(left(position));
    },
    index: () => real(position),
  };
}
