/**
 * Continuous loop for a CSS scroll-snap row (home hero, photo carousels,
 * lightboxes, the product photo row on a phone).
 *
 * It adds hidden copies of all the slides before the first and after the last.
 * The row always moves in the direction asked. To leave a copy, the row moves by
 * the width of all the real slides at once: the copy and the real slide look the
 * same, so the move cannot be seen, even mid-animation. A finger that touches the
 * row on a copy first moves it to the real slide (the touch stops the row, also
 * mid-fling), so each swipe starts from a real slide. The full set of copies at
 * each end gives room for the fling of a quick swipe.
 * Copies are not headings and cannot be reached by screen readers or Tab.
 *
 * - Arrow buttons and keys: snap is off while the row animates, so a press during
 *   an animation continues from where the row is (no jump to a slide).
 * - Swipe and trackpad: the row leaves a copy when it has stopped and no finger is
 *   on it, or at the moment a finger lands (the touch stops the row), so the
 *   browser's own scrolling is never interrupted.
 *
 *   const row = loop(track, { onChange: (index) => ... });
 *   row.go(1); row.jump(3); row.index();
 */
export interface Loop {
  /** Move by a number of slides (-1 = previous, 1 = next) */
  go(step: number): void;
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
    clone.querySelectorAll('img').forEach((img) => (img.loading = 'lazy'));
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    if (copyClass) clone.classList.add(...copyClass.split(' '));
    return clone;
  };
  track.prepend(...slides.map(copy));
  track.append(...slides.map(copy));
  const all = [...track.children] as HTMLElement[];

  // Positions in the row: 0..count - 1 = copies, first..last = real slides, last + 1.. = copies.
  const first = count;
  const last = 2 * count - 1;
  // Arrows go at most one copy past the real slides, so an animation has the same length as
  // with one copy at each end (the other copies are for swipes only)
  const clamp = (p: number) => Math.max(first - 1, Math.min(last + 1, p));
  let position = first; // the slide nearest to the view
  let target = first; // where the arrows are taking the row (quick presses add up)
  let animating = false; // an arrow animation is running (snap is off)
  let touching = false; // a finger is on the row
  let stall = 0; // timer: an arrow animation that stopped part way
  const real = (p: number) => (((p - first) % count) + count) % count;
  const smooth: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

  // The scroll position that shows slide p
  const left = (p: number, row = track.getBoundingClientRect()) => {
    const slide = all[p].getBoundingClientRect();
    const offset = track.scrollLeft + slide.left - row.left;
    return align === 'center' ? offset - (track.clientWidth - slide.width) / 2 : offset;
  };
  const instant = (x: number) => track.scrollTo({ left: x, behavior: 'instant' });
  const width = () => left(first + 1) - left(first); // one slide and its gap
  const at = () => first + (track.scrollLeft - left(first)) / (width() || 1); // position with a fraction, e.g. 3.6
  const nearest = () => {
    const row = track.getBoundingClientRect();
    const distance = (p: number) => Math.abs(left(p, row) - track.scrollLeft);
    let best = 0;
    for (let p = 1; p < all.length; p++) if (distance(p) < distance(best)) best = p;
    return best;
  };
  const snap = (on: boolean) => {
    track.style.scrollSnapType = on ? '' : 'none';
  };
  // Move by all the real slides (1 = forward). A copy and its real slide look the same.
  // Snap is off for the move, or the browser moves a row between two slides to the nearest one.
  const wrap = (direction: 1 | -1) => {
    const type = track.style.scrollSnapType;
    snap(false);
    instant(track.scrollLeft + direction * count * width());
    track.style.scrollSnapType = type;
  };

  // Arrow animation: scroll towards the target. A target past a copy waits at the copy.
  const aim = () => track.scrollTo({ left: left(clamp(target)), behavior: smooth });
  // When the row reaches the last (or first) real slide on its way past it, move by all
  // the slides, so that the next slides are ahead (cannot be seen). True if it moved.
  const rebase = () => {
    const now = at();
    if (target > last && now >= last) {
      wrap(-1);
      target -= count;
      return true;
    }
    if (target < first && now <= first) {
      wrap(1);
      target += count;
      return true;
    }
    return false;
  };

  // When the row has stopped: leave a copy, and turn snap back on
  const settle = () => {
    if (touching || !track.clientWidth) return;
    if (animating && rebase()) aim(); // more presses are waiting (if none, the row is already there)
    const p = at();
    const goal = left(clamp(target));
    if (animating && Math.abs(track.scrollLeft - goal) > 2) {
      // Still on the way: Chrome also sends scrollend when an animation is replaced. If the
      // row has really stopped short (the animation was cancelled), accept where it is.
      const x = track.scrollLeft;
      clearTimeout(stall);
      stall = window.setTimeout(() => {
        if (animating && track.scrollLeft === x) {
          animating = false;
          settle();
        }
      }, 100);
      return;
    }
    animating = false;
    let n = Math.round(p);
    if (n < first) {
      wrap(1);
      n += count;
    } else if (n > last) {
      wrap(-1);
      n -= count;
    }
    target = n; // the scroll event sets `position` (and calls onChange if the slide changed)
    snap(true);
  };

  // 'scrollend' waits for the finger to lift and the snap to finish. A short wait after the
  // last movement or finger lift is also needed: when a finger is still down as the row stops
  // (fast swipes), 'scrollend' has already fired, and no new one may come. Browsers without
  // 'scrollend' use only the wait.
  // The wait acts only on a row that rests on a slide: between two slides, the browser's snap
  // has still to move it (its scroll events start the wait again).
  let timer = 0;
  const rest = () => {
    const p = at();
    if (animating || Math.abs(p - Math.round(p)) < 0.02) settle();
  };
  const later = () => {
    clearTimeout(timer);
    timer = window.setTimeout(rest, 150);
  };
  track.addEventListener('scrollend', settle);

  track.addEventListener(
    'scroll',
    () => {
      if (!track.clientWidth) return; // hidden (a closed lightbox)
      const p = nearest();
      const changed = real(p) !== real(position);
      position = p;
      if (changed) onChange?.(real(p));
      if (animating && (target > last + 1 || target < first - 1) && rebase()) aim(); // quick presses past a copy
      later();
    },
    { passive: true },
  );

  // A finger, trackpad or mouse wheel on the row takes over from an arrow animation
  const stopArrows = () => {
    if (!animating) return;
    animating = false;
    snap(true);
  };
  track.addEventListener(
    'touchstart',
    () => {
      // A finger stops the row at once (also mid-fling or mid-snap). On a copy, move to the
      // real slide before the swipe starts, so quick swipes never use up the copies.
      stopArrows();
      settle();
      touching = true;
    },
    { passive: true },
  );
  track.addEventListener('wheel', stopArrows, { passive: true });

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
    stopArrows();
    if (rowWidth) instant(left(position));
  });

  instant(left(first));

  return {
    go(step) {
      clearTimeout(timer);
      clearTimeout(stall);
      const now = at();
      if (!animating) target = Math.round(now);
      animating = true;
      snap(false);
      // Every press counts (at most two full turns ahead of the row)
      target = Math.max(Math.floor(now) - 2 * count, Math.min(Math.ceil(now) + 2 * count, target + step));
      rebase();
      aim();
      if (smooth === 'instant') settle();
    },
    jump(index) {
      clearTimeout(timer);
      clearTimeout(stall);
      animating = false;
      snap(true);
      position = target = first + index;
      instant(left(position));
    },
    index: () => real(position),
  };
}
