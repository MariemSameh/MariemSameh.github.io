import { setLenis } from './scroll';

/**
 * Loads GSAP + ScrollTrigger + Lenis lazily and wires:
 *  - Lenis smooth scrolling (desktop, fine pointer only; touch keeps native scrolling)
 *  - scroll-triggered reveals for every [data-reveal] element
 *  - parallax for [data-parallax="<speed>"]
 * Returns a cleanup function. Never called when the visitor prefers reduced motion.
 */
export async function startMotion(): Promise<() => void> {
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
  gsap.registerPlugin(ScrollTrigger);

  let lenis: InstanceType<typeof Lenis> | null = null;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let tick: ((time: number) => void) | null = null;
  if (fine) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    tick = (time: number) => lenis!.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  document.documentElement.classList.add('js-motion');

  const revealed = new WeakSet<Element>();
  const setupReveals = () => {
    const els = gsap.utils.toArray<HTMLElement>('[data-reveal]').filter((el) => !revealed.has(el));
    els.forEach((el) => revealed.add(el));
    ScrollTrigger.batch(els, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          overwrite: true,
          // Mark as revealed: the hidden-state CSS (translateY) must not apply again.
          onComplete: () =>
            batch.forEach((el) => {
              (el as HTMLElement).dataset['revealed'] = '';
              gsap.set(el, { clearProps: 'transform,opacity' });
            }),
        }),
    });
  };
  setupReveals();

  const parallax = gsap.utils.toArray<HTMLElement>('[data-parallax]').map((el) =>
    gsap.to(el, {
      yPercent: Number(el.dataset['parallax'] ?? 10),
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    }),
  );

  // Content can change height (windows, tabs): keep trigger positions accurate.
  let refreshTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  ro.observe(document.body);
  // Newly mounted [data-reveal] nodes (tab switches, case studies).
  let revealTimer = 0;
  const mo = new MutationObserver(() => {
    window.clearTimeout(revealTimer);
    revealTimer = window.setTimeout(setupReveals, 120);
  });
  mo.observe(document.querySelector('app-root')!, { childList: true, subtree: true });

  return () => {
    window.clearTimeout(refreshTimer);
    window.clearTimeout(revealTimer);
    ro.disconnect();
    mo.disconnect();
    parallax.forEach((t) => t.scrollTrigger?.kill());
    ScrollTrigger.getAll().forEach((t) => t.kill());
    if (tick) gsap.ticker.remove(tick);
    lenis?.destroy();
    setLenis(null);
    document.documentElement.classList.remove('js-motion');
  };
}
