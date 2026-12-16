/**
 * Tiny GSAP-compatible subset used by the section reveal animations.
 * Built on the Web Animations API + IntersectionObserver, so it ships ~2 KB
 * instead of GSAP + ScrollTrigger and never forces layout on startup.
 *
 * Supported: gsap.context, gsap.fromTo, gsap.to (repeat/yoyo), gsap.timeline
 * with fromTo + position ('-=n' or absolute seconds), stagger, delay, ease,
 * props opacity/x/y/scale, and scrollTrigger.start of the form 'top NN%'.
 */

type Target = Element | Element[] | HTMLCollection | NodeListOf<Element> | null | undefined;
type Vars = {
  opacity?: number;
  x?: number;
  y?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  ease?: string;
  repeat?: number;
  yoyo?: boolean;
  scrollTrigger?: { trigger?: Element | null; start?: string };
  [key: string]: unknown;
};

const EASES: Record<string, string> = {
  'power1.inOut': 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
  'power2.out': 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  'power3.out': 'cubic-bezier(0.165, 0.84, 0.44, 1)',
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const toArray = (t: Target): HTMLElement[] => {
  if (!t) return [];
  if (t instanceof Element) return [t as HTMLElement];
  return Array.from(t as ArrayLike<Element>) as HTMLElement[];
};

const frame = (v: Vars): Keyframe => {
  const k: Keyframe = {};
  if (v.opacity !== undefined) k.opacity = v.opacity;
  if (v.x !== undefined || v.y !== undefined || v.scale !== undefined) {
    k.transform = `translate(${v.x ?? 0}px, ${v.y ?? 0}px) scale(${v.scale ?? 1})`;
  }
  return k;
};

// Cleanup registry for the currently running gsap.context()
let active: Array<() => void> | null = null;
const track = (fn: () => void) => active?.push(fn);

function play(els: HTMLElement[], from: Vars, to: Vars, startAt = 0) {
  const kf = [frame(from), frame(to)];
  const duration = (to.duration ?? 0.5) * 1000;
  const easing = EASES[to.ease ?? ''] ?? EASES['power2.out'];
  els.forEach((el, i) => {
    const anim = el.animate(kf, {
      duration,
      delay: (startAt + (to.delay ?? 0) + i * (to.stagger ?? 0)) * 1000,
      easing,
      fill: 'both',
    });
    track(() => anim.cancel());
  });
}

function fromTo(targets: Target, from: Vars, to: Vars, startAt = 0) {
  const els = toArray(targets);
  if (!els.length || reducedMotion()) return;
  const st = to.scrollTrigger;
  if (!st) return play(els, from, to, startAt);

  // Like ScrollTrigger: hidden until the trigger crosses the start line, then animate in.
  // Elements are only touched once they come within a viewport of the screen, so the
  // initial page load does no animation/style work for content far below the fold.
  const pct = Number(/top (\d+)%/.exec(st.start ?? '')?.[1] ?? 90);
  const trigger = (st.trigger as HTMLElement) ?? els[0];
  const cancelAll = () => els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  let armed = false;
  const prepare = new IntersectionObserver(
    (entries) => {
      if (armed || !entries.some((e) => e.isIntersecting)) return;
      armed = true;
      prepare.disconnect();
      const hidden = frame(from);
      els.forEach((el) => el.animate([hidden, hidden], { fill: 'forwards', duration: 1 }));
      reveal.observe(trigger);
    },
    { rootMargin: '0px 0px 100% 0px' }
  );
  const reveal = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      reveal.disconnect();
      cancelAll();
      play(els, from, to);
    },
    { rootMargin: `0px 0px -${100 - pct}% 0px` }
  );
  prepare.observe(trigger);
  track(() => {
    prepare.disconnect();
    reveal.disconnect();
    cancelAll();
  });
}

function to(targets: Target, vars: Vars) {
  const els = toArray(targets);
  if (!els.length || reducedMotion()) return;
  els.forEach((el) => {
    const anim = el.animate([frame({}), frame(vars)], {
      duration: (vars.duration ?? 0.5) * 1000,
      easing: EASES[vars.ease ?? ''] ?? 'ease',
      iterations: vars.repeat === -1 ? Infinity : (vars.repeat ?? 0) + 1,
      direction: vars.yoyo ? 'alternate' : 'normal',
      fill: 'both',
    });
    track(() => anim.cancel());
  });
}

function timeline({ defaults = {} }: { defaults?: Vars } = {}) {
  let end = 0;
  const tl = {
    fromTo(targets: Target, from: Vars, toVars: Vars, position?: number | string) {
      const v = { ...defaults, ...toVars };
      let start = end;
      if (typeof position === 'number') start = position;
      else if (typeof position === 'string' && position.startsWith('-=')) start = Math.max(0, end - parseFloat(position.slice(2)));
      const n = toArray(targets).length;
      end = Math.max(end, start + (v.duration ?? 0.5) + (v.stagger ?? 0) * Math.max(0, n - 1));
      fromTo(targets, from, v, start);
      return tl;
    },
  };
  return tl;
}

function context(fn: () => void, _scope?: unknown) {
  const cleanups: Array<() => void> = [];
  const prev = active;
  active = cleanups;
  try {
    fn();
  } finally {
    active = prev;
  }
  return { revert: () => cleanups.splice(0).forEach((c) => c()) };
}

export const gsap = { context, fromTo, to, timeline, registerPlugin: (..._p: unknown[]) => {} };
export const ScrollTrigger = {};
