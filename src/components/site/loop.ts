/**
 * Continuous loop for a row of slides (home hero, photo carousels, lightboxes,
 * the product photo row on a phone), with Embla Carousel as on V5.
 *
 * Embla follows the finger itself and moves the slides with a CSS transform, so a
 * swipe, a trackpad or wheel scroll (plugin), an arrow button or a key always moves
 * on at once, past the last slide to the first, with no wait for the browser.
 *
 * Markup: a root with `overflow: hidden` (the window onto the row), and in it the
 * row (`display: flex`), whose children are the slides. A gap between slides is a
 * right margin on each slide (Embla also needs it after the last one to loop).
 *
 *   const row = loop(root, { onChange: (index) => ... });
 *   row.go(1); row.jump(3); row.index();
 */
import EmblaCarousel, { type EmblaOptionsType } from 'embla-carousel';
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures';

export interface Loop {
  /** Move by one slide (-1 = previous, 1 = next) */
  go(step: -1 | 1): void;
  /** Show a slide at once, with no animation (index from 0) */
  jump(index: number): void;
  /** The slide shown now (index from 0) */
  index(): number;
}

interface Options {
  /** Called when a different slide shows (index from 0) */
  onChange?: (index: number) => void;
  /** 'center' for a row whose slides are narrower than the root */
  align?: 'start' | 'center';
  /** Embla options per media query, for example to turn the row off on large screens */
  breakpoints?: EmblaOptionsType['breakpoints'];
}

/** Embla's speed setting for every move (lower is faster; Embla's default is 25) */
const SPEED = 15;

export function loop(root: HTMLElement, { onChange, align = 'start', breakpoints }: Options = {}): Loop {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embla = EmblaCarousel(root, { loop: true, align, breakpoints, duration: SPEED }, [WheelGesturesPlugin()]);
  // Embla moves a row after a swipe at a fixed, slower speed (about 0.6 s; `duration` does not
  // apply to swipes). Use the same speed as the buttons: about 0.3 s, as fast as native scrolling.
  embla.on('pointerUp', () => embla.internalEngine().scrollBody.useDuration(SPEED));
  if (onChange) embla.on('select', () => onChange(embla.selectedScrollSnap()));

  return {
    go(step) {
      // Reduced motion: buttons and keys change slides at once (a swipe still follows the finger)
      if (!reduced) return step > 0 ? embla.scrollNext() : embla.scrollPrev();
      const count = embla.scrollSnapList().length;
      embla.scrollTo((embla.selectedScrollSnap() + step + count) % count, true);
    },
    jump(index) {
      embla.reInit(); // measure again: the row may have been hidden (a closed lightbox)
      embla.scrollTo(index, true);
    },
    index: () => embla.selectedScrollSnap(),
  };
}
