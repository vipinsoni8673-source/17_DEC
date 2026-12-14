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
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackProgress, setTrackProgress] = useState(0);
  const [trackTimes, setTrackTimes] = useState({ cur: 0, dur: 0 });
  const [sfxOn, setSfxOn] = useState(() => load('sfx', true));
  const [menuOpen, setMenuOpen] = useState(false);
  const [secretUnlocked, setSecretUnlocked] = useState(() => load('secret', false));
  const [secretOpen, setSecretOpen] = useState(false);
  const [hiddenFound, setHiddenFound] = useState(() => load('hidden', []));
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);
  const bgAudio = useRef(null);
  const trackIdxRef = useRef(0);
  const phaseRef = useRef(phase);
  const holdRef = useRef(bgHold);
  phaseRef.current = phase;
  holdRef.current = bgHold;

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

  // Single unified audio element for both background music and Our Little Playlist
  const ensureAudio = useCallback(() => {
    if (bgAudio.current) return bgAudio.current;
    const tracks = siteConfig.playlist.filter((t) => t.src);
    if (!tracks.length) return null;
    const el = new Audio();
    el.preload = 'metadata';
    el.volume = 0.45;
    el.src = tracks[0].src;
    el.setAttribute('data-track', '0');

    el.addEventListener('timeupdate', () => {
      if (el.duration && Number.isFinite(el.duration)) {
        setTrackProgress((el.currentTime / el.duration) * 100);
        setTrackTimes({ cur: el.currentTime, dur: el.duration });
      }
    });
    el.addEventListener('loadedmetadata', () => {
      if (el.duration && Number.isFinite(el.duration)) {
        setTrackTimes((t) => ({ ...t, dur: el.duration }));
      }
    });
    el.addEventListener('ended', () => {
      const list = siteConfig.playlist.filter((t) => t.src);
      if (!list.length) return;
      const nextIdx = (trackIdxRef.current + 1) % list.length;
      trackIdxRef.current = nextIdx;
      setTrackIndex(nextIdx);
      setTrackProgress(0);
      setTrackTimes({ cur: 0, dur: 0 });
      el.src = list[nextIdx].src;
      el.setAttribute('data-track', String(nextIdx));
      el.currentTime = 0;
      if (!holdRef.current && phaseRef.current === 'main') {
        el.play().catch(() => {});
      }
    });

    bgAudio.current = el;
    return el;
  }, []);

  // Sync play/pause with musicOn, bgHold (e.g. voice note), and phase
  useEffect(() => {
    const el = ensureAudio();
    if (!el) return;
    if (bgHold || !musicOn || phase !== 'main') {
      el.pause();
    } else {
      el.play().catch(() => {});
    }
  }, [musicOn, bgHold, phase, ensureAudio]);

  // Switch immediately to any clicked song: stops current song, plays new one from 0:00, then continues to next
  const playTrack = useCallback((idx) => {
    const list = siteConfig.playlist.filter((t) => t.src);
    if (!list.length) return;
    const safeIdx = ((idx % list.length) + list.length) % list.length;
    const el = ensureAudio();
    if (!el) return;

    el.pause();
    trackIdxRef.current = safeIdx;
    setTrackIndex(safeIdx);
    setTrackProgress(0);
    setTrackTimes({ cur: 0, dur: 0 });

    if (el.getAttribute('data-track') !== String(safeIdx)) {
      el.src = list[safeIdx].src;
      el.setAttribute('data-track', String(safeIdx));
    }
    el.currentTime = 0;
    setBgHold(false);
    setMusicOn(true);
    el.play().catch(() => {});
  }, [ensureAudio]);

  const seekTrack = useCallback((ratio) => {
    const el = bgAudio.current;
    if (!el || !el.duration || !Number.isFinite(el.duration)) return;
    const r = Math.min(1, Math.max(0, ratio));
    el.currentTime = r * el.duration;
    setTrackProgress(r * 100);
    setTrackTimes({ cur: el.currentTime, dur: el.duration });
  }, []);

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
      musicOn, setMusicOn, bgHold, setBgHold,
      trackIndex, trackProgress, trackTimes, playTrack, seekTrack,
      sfxOn, setSfxOn, menuOpen, setMenuOpen,
      secretUnlocked, unlockSecret, secretOpen, setSecretOpen, hiddenFound, findHidden,
      toast, showToast, goTo, next, prev, restart,
    }),
    [
      phase, index, direction, maxUnlocked, visited, theme,
      musicOn, bgHold, trackIndex, trackProgress, trackTimes, playTrack, seekTrack,
      sfxOn, menuOpen, secretUnlocked, secretOpen, hiddenFound, toast,
      findHidden, showToast, goTo, next, prev, restart, unlockSecret,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
