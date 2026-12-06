import { Suspense, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, TOTAL, useApp } from './context/AppContext';
import AuroraBackdrop from './components/AuroraBackdrop';
import StarField from './components/StarField';
import FloatingHearts from './components/FloatingHearts';
import CustomCursor from './components/CustomCursor';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import MenuDrawer from './components/MenuDrawer';
import BirthdayBuddy from './components/BirthdayBuddy';
import { TopBar, BottomBar } from './components/Navigation';
import { Toast, SecretMessage } from './components/Overlays';
import { screens } from './screens';
import { screenMeta } from './screens/meta';
import { transitions } from './screens/transitions';
import './styles/base.css';
import './styles/layout.css';

function ScreenFallback() {
  return <div className="screen-fallback"><span>✦</span></div>;
}

function Experience() {
  const { index, direction, next, prev, setMenuOpen, menuOpen } = useApp();
  const touch = useRef(null);
  const Current = screens[index];
  const variants = transitions[screenMeta[index].transition] || transitions.zoom;

  // Keyboard navigation (arrow keys) — ignored while typing or while a game owns the arrows.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setMenuOpen(false); return; }
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (document.body.dataset.noNav === '1' || menuOpen) return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, setMenuOpen, menuOpen]);

  // Touch swipe navigation — elements marked [data-noswipe] (games, sliders, scratch cards) are exempt.
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = e.target.closest?.('[data-noswipe]') ? null : { x: t.clientX, y: t.clientY, time: Date.now() };
  };
  const onTouchEnd = (e) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - s.time < 700) {
      if (dx < 0) next(); else prev();
    }
  };

  return (
    <div className="app">
      <TopBar />
      <main className="stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.section
            key={index}
            className={`screen screen-${index + 1}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            aria-label={`Screen ${index + 1} of ${TOTAL}: ${screenMeta[index].title}`}
          >
            <Suspense fallback={<ScreenFallback />}>
              <Current />
            </Suspense>
          </motion.section>
        </AnimatePresence>
      </main>
      <BottomBar />
      <BirthdayBuddy />
      <MenuDrawer />
      <SecretMessage />
    </div>
  );
}

function Root() {
  const { phase, setPhase } = useApp();
  return (
    <>
      <AuroraBackdrop />
      <StarField />
      <FloatingHearts />
      <CustomCursor />
      {phase === 'main' && <Experience />}
      <AnimatePresence>
        {phase === 'loading' && <LoadingScreen key="loader" onDone={() => setPhase('welcome')} />}
      </AnimatePresence>
      <AnimatePresence>{phase === 'welcome' && <WelcomeScreen key="welcome" />}</AnimatePresence>
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}
