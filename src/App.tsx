import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { PROFILE } from './content/profile';
import { sound } from './lib/audio';
import { useFinePointer, useReducedMotion } from './lib/hooks';
import { startMotion } from './lib/motion';
import { hasWebGL } from './lib/webgl';
import { BackToTop } from './components/chrome/BackToTop';
import { Cursor } from './components/chrome/Cursor';
import { Header, useActiveChapter, useScrollToHashOnLoad } from './components/chrome/Header';
import { ShortcutsDialog, useGlobalShortcuts } from './components/chrome/Shortcuts';
import { Starfield } from './components/chrome/Starfield';
import { NextChapter } from './components/contact/NextChapter';
import { CaseStudy } from './components/galaxy/CaseStudy';
import { Galaxy } from './components/galaxy/Galaxy';
import { Lab } from './components/lab/Lab';
import { DevOS } from './components/os/DevOS';
import { Hero } from './components/portal/Hero';
import { Intro } from './components/portal/Intro';
import { Preloader } from './components/portal/Preloader';
import { Universe } from './components/universe/Universe';

type Phase = 'loading' | 'intro' | 'ready';
const ENTERED_KEY = 'frontier:entered';

function alreadyEntered(): boolean {
  try {
    // Deep links (#lab, #case/...) and return visits in this session skip the intro.
    return sessionStorage.getItem(ENTERED_KEY) === '1' || (location.hash.length > 1 && location.hash !== '#portal');
  } catch {
    return false;
  }
}

export function App() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const [phase, setPhase] = useState<Phase>('loading');
  const active = useActiveChapter();

  useGlobalShortcuts();
  useEffect(() => sound.autoStart(), []);

  const tasks = useMemo(
    () => [
      () => document.fonts.load('700 64px "Unbounded Variable"'),
      () => document.fonts.load('400 16px "Manrope Variable"'),
      () => {
        const img = new Image();
        img.src = window.innerWidth <= 640 ? PROFILE.photo.srcSmall : PROFILE.photo.src;
        return img.decode();
      },
      // Warm the 3D chunk during the intro on large screens; phones fetch it lazily near the universe.
      ...(hasWebGL() && window.innerWidth >= 1024 ? [() => import('./components/universe/UniverseScene')] : []),
    ],
    [],
  );

  // Motion system (smooth scroll + scroll reveals) once the experience is live.
  useEffect(() => {
    if (phase !== 'ready' || reduced) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    startMotion()
      .then((c) => {
        if (cancelled) c();
        else cleanup = c;
      })
      .catch(() => document.documentElement.classList.remove('js-motion'));
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [phase, reduced]);

  useScrollToHashOnLoad(phase === 'ready');

  const enter = () => {
    try {
      sessionStorage.setItem(ENTERED_KEY, '1');
    } catch {
      /* private mode */
    }
    setPhase('ready');
  };

  return (
    <>
      <a href="#os" className="sr-only z-[200] rounded-full bg-cyan px-4 py-2 font-semibold text-void focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Starfield reduced={reduced} />
      {fine && !reduced && <Cursor />}

      <AnimatePresence>{phase === 'loading' && <Preloader key="pre" tasks={tasks} onDone={() => setPhase(alreadyEntered() ? 'ready' : 'intro')} />}</AnimatePresence>
      <AnimatePresence>{phase === 'intro' && <Intro key="intro" reduced={reduced} onEnter={enter} />}</AnimatePresence>

      <div inert={phase !== 'ready'} aria-hidden={phase !== 'ready'}>
        <Header active={active} />
        <main className="overflow-x-clip">
          <Hero play={phase === 'ready'} reduced={reduced} />
          <Universe reduced={reduced} />
          <DevOS />
          <Lab />
          <Galaxy reduced={reduced} />
          <NextChapter reduced={reduced} />
        </main>
        <BackToTop />
      </div>

      <CaseStudy />
      <ShortcutsDialog />
    </>
  );
}
