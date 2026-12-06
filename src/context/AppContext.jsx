import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { load, save } from '../utils/storage';
import * as audio from '../utils/audio';
import { clamp } from '../utils/helpers';
import { burst, rain } from '../utils/confetti';
import { siteConfig } from '../config/siteConfig';

export const TOTAL = 22;
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [phase, setPhase] = useState('loading'); // loading | welcome | main
  const [index, setIndex] = useState(() => clamp(load('screen', 0), 0, TOTAL - 1));
  const [direction, setDirection] = useState(1);
  const [maxUnlocked, setMaxUnlocked] = useState(() => clamp(load('max', 0), 0, TOTAL - 1));
  const [visited, setVisited] = useState(() => load('visited', [0]));
  const [theme, setTheme] = useState(() => load('theme', 'night'));
  const [musicOn, setMusicOn] = useState(false);
  const [bgHold, setBgHold] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => load('sfx', true));
  const [menuOpen, setMenuOpen] = useState(false);
  const [secretUnlocked, setSecretUnlocked] = useState(() => load('secret', false));
  const [secretOpen, setSecretOpen] = useState(false);
  const [hiddenFound, setHiddenFound] = useState(() => load('hidden', []));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const bgAudio = useRef(null);
  const bgTrackIdx = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'night' ? '#0b0b2b' : '#ffeaf5');
    save('theme', theme);
  }, [theme]);

  useEffect(() => {
    audio.setSfxEnabled(sfxOn);
    save('sfx', sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    save('screen', index);
    save('max', maxUnlocked);
    save('visited', visited);
  }, [index, maxUnlocked, visited]);

  // Background music — plays ONLY the 3 songs from siteConfig.playlist. Never autoplays.
  useEffect(() => {
    const tracks = siteConfig.playlist.filter((t) => t.src);
    if (!tracks.length) return undefined;
    if (!bgAudio.current) {
      const el = new Audio();
      el.volume = 0.35;
      el.src = tracks[0].src;
      el.addEventListener('ended', () => {
        bgTrackIdx.current = (bgTrackIdx.current + 1) % tracks.length;
        el.src = tracks[bgTrackIdx.current].src;
        el.play().catch(() => {});
      });
      bgAudio.current = el;
    }
    const el = bgAudio.current;
    if (bgHold || !musicOn || phase !== 'main') {
      el.pause();
    } else {
      el.play().catch(() => {});
    }
    return undefined;
  }, [musicOn, bgHold, phase]);

  const showToast = useCallback((message, ms = 3200) => {
    setToast({ message, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const goTo = useCallback(
    (i, opts = {}) => {
      const target = clamp(i, 0, TOTAL - 1);
      if (!opts.force && target > maxUnlocked + 0) return false;
      setIndex((cur) => {
        setDirection(target >= cur ? 1 : -1);
        return target;
      });
      setMaxUnlocked((m) => Math.max(m, target));
      setVisited((v) => (v.includes(target) ? v : [...v, target]));
      setMenuOpen(false);
      audio.sfx.whoosh();
      return true;
    },
    [maxUnlocked],
  );

  const next = useCallback(() => {
    if (index < TOTAL - 1) goTo(index + 1, { force: true });
  }, [index, goTo]);
  const prev = useCallback(() => {
    if (index > 0) goTo(index - 1, { force: true });
  }, [index, goTo]);

  const unlockSecret = useCallback(() => {
    setSecretUnlocked(true);
    save('secret', true);
  }, []);

  const findHidden = useCallback(
    (id) => {
      if (hiddenFound.includes(id)) {
        showToast('You already found this one ⭐');
        return;
      }
      const list = [...hiddenFound, id];
      setHiddenFound(list);
      save('hidden', list);
      audio.sfx.sparkle();
      const msg = siteConfig.hiddenSurprises[list.length - 1] || '⭐ Hidden star found!';
      if (list.length >= 5) {
        showToast(siteConfig.hiddenAllMessage, 5000);
        burst({ x: 0.5, y: 0.5 });
        rain(2500);
      } else {
        showToast(`${msg} (${list.length}/5)`);
      }
    },
    [hiddenFound, showToast],
  );

  const restart = useCallback(() => {
    setDirection(-1);
    setIndex(0);
    setMenuOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      phase, setPhase, index, direction, maxUnlocked, visited, theme, setTheme,
      musicOn, setMusicOn, bgHold, setBgHold, sfxOn, setSfxOn, menuOpen, setMenuOpen,
      secretUnlocked, unlockSecret, secretOpen, setSecretOpen, hiddenFound, findHidden,
      toast, showToast, goTo, next, prev, restart,
    }),
    [phase, index, direction, maxUnlocked, visited, theme, musicOn, bgHold, sfxOn, menuOpen, secretUnlocked, secretOpen, hiddenFound, toast, findHidden, showToast, goTo, next, prev, restart, unlockSecret],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
