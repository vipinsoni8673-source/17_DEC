import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { heartsBurst } from '../utils/confetti';
import './BirthdayBuddy.css';

const SCREEN_GREETINGS = [
  `Hii ${siteConfig.name}! Vipin said he loves u soo muchhh 💖🍦 Here’s chocolate ice cream for you!`,
  'Vipin told me to tell you… you’re the prettiest girl in the whole universe 😳✨',
  '17 December! Vipin has been counting down to today just for you 🎂💖',
  'Vipin wrote 23 things he adores about you… go read them and blush! 🙈🍫',
  'Psst Riya! Vipin sealed this letter with way too much love 💌',
  'Aww look at you & Vipin!! My teddy heart is melting faster than this ice cream 🍦💖',
  'Vipin packed this whole jar with wishes for your smile 🫙💗',
  'Press play! Vipin says let’s dance a little together 🎵🍦',
  'Vipin already knows the answer: you’re 100% his favourite person ✨',
  'Scratch the cards! Vipin hid sweet little secrets under the foil 🍫',
  'Crack the cookie! Spoiler: your fortune has a lot of Vipin’s love in it 🥠💖',
  'Vipin wrapped three surprises for you! Open them all 🎁',
  'Catch the hearts! Every pink heart is from Vipin 💖',
  'Mirror, mirror… Vipin says you don’t even need a mirror to know you’re stunning ✨',
  'Pop the balloons! Vipin tied a wish to every single one 🎈',
  'Shhh… Vipin wrote the things he gets shy saying out loud 🙈✍️',
  'Vipin grew a whole garden of compliments just to make you smile 🌸',
  'Launch a wish! Vipin says he’ll try to make every single one come true 🌠',
  'A thousand tomorrows… and Vipin wants to spend every one with you ☁️💖',
  'Close your eyes & blow out the candles! I’ll guard your chocolate ice cream 🍦🎂',
  'HAPPY BIRTHDAY RIYA!! Vipin loves you SOO MUCH!! Tap the sky for heart fireworks 🎆💖',
  'Riya, Vipin poured his whole heart into this… don’t forget the secret message 💖🔐',
];

const REACTIONS = [
  { action: 'offer', text: 'Here Riya, take a bite! 🍦🍫 Vipin said chocolate ice cream for his favourite girl!' },
  { action: 'kiss', text: 'Flying kiss from Vipin!! 😘💋 He said he loves u soo muchhh!' },
  { action: 'blush', text: 'Don’t blush too hard Riya… okay actually DO blush, Vipin loves it 🙈💖' },
  { action: 'jump', text: 'Hii Riya! Vipin is literally smiling right now thinking about you 🥰✨' },
  { action: 'offer', text: 'Vipin told me: one bite of chocolate ice cream = one million hugs 🍦🧸' },
  { action: 'blush', text: 'Psst… Vipin says you look extra cute when you’re smiling at your screen 😳💗' },
  { action: 'kiss', text: 'Sending endless love on behalf of Vipin!! You mean the world to him 💋💕' },
  { action: 'jump', text: 'Vipin says: Happy Birthday to the girl who stole his whole heart! 💖🎉' },
];

/**
 * Walking, interactive Teddy Bear holding chocolate ice cream for Riya.
 * - Walks across the screen with animated legs & waddle
 * - Walks forward & grows bigger toward the next page when navigating
 * - Reacts whenever Riya taps ANY button with blush-worthy Vipin messages,
 *   ice-cream offers, flying kisses, and happy jumps!
 */
export default function BirthdayBuddy() {
  const { index, direction } = useApp();
  const [minimized, setMinimized] = useState(false);
  const [xPct, setXPct] = useState(14); // 8..76 (% across viewport width)
  const [facing, setFacing] = useState(1); // 1 = right, -1 = left
  const [walking, setWalking] = useState(false);
  const [scale, setScale] = useState(1);
  const [action, setAction] = useState('idle'); // idle | offer | kiss | blush | jump
  const [line, setLine] = useState(SCREEN_GREETINGS[0]);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [kissId, setKissId] = useState(0);

  const reactIdx = useRef(0);
  const lastReactAt = useRef(0);
  const timers = useRef([]);

  const addTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const clampX = (pct) => {
    const mobile = typeof window !== 'undefined' && window.innerWidth < 640;
    return Math.min(mobile ? 56 : 74, Math.max(mobile ? 12 : 8, pct));
  };

  // Trigger a cute reaction (offer ice cream / blush / flying kiss / happy jump)
  const performReaction = (customText, customAction) => {
    const item = REACTIONS[reactIdx.current % REACTIONS.length];
    reactIdx.current += 1;
    const act = customAction || item.action;
    const msg = customText || item.text;
    const mobile = typeof window !== 'undefined' && window.innerWidth < 640;

    setAction(act);
    setLine(msg);
    setBubbleOpen(true);
    setScale(mobile ? 1.18 : 1.32); // steps closer & gets bigger for her!
    if (act === 'kiss') setKissId((k) => k + 1);

    addTimer(() => {
      setScale(1);
      setAction('idle');
    }, 2400);
    addTimer(() => setBubbleOpen(false), 5400);
  };

  // Walk with her to the next/previous page — growing bigger as he walks forward!
  useEffect(() => {
    clearTimers();
    const goingForward = direction >= 0;
    const mobile = typeof window !== 'undefined' && window.innerWidth < 640;
    setFacing(goingForward ? 1 : -1);
    setWalking(true);
    setScale(mobile ? 1.2 : 1.34); // gets visibly bigger as he walks with her toward the next page!
    setAction('offer');
    setLine(SCREEN_GREETINGS[index] || SCREEN_GREETINGS[0]);
    setBubbleOpen(true);

    // Stride across to a new spot on the screen
    const rawX = goingForward
      ? 16 + ((index * 19) % 54)
      : 68 - ((index * 17) % 52);
    setXPct(clampX(rawX));

    addTimer(() => {
      setWalking(false);
      setScale(mobile ? 1.06 : 1.12);
    }, 1500);
    addTimer(() => {
      setScale(1);
      setAction('idle');
    }, 2800);
    addTimer(() => setBubbleOpen(false), 6800);
  }, [index, direction]);

  // Gentle autonomous stroll every ~9s so he feels alive walking across the screen
  useEffect(() => {
    if (minimized) return undefined;
    const iv = setInterval(() => {
      if (Date.now() - lastReactAt.current < 4500) return;
      setXPct((cur) => {
        const next = cur < 36 ? clampX(cur + 22 + Math.random() * 12) : clampX(cur - 22 - Math.random() * 12);
        setFacing(next >= cur ? 1 : -1);
        return next;
      });
      setWalking(true);
      addTimer(() => setWalking(false), 1700);
    }, 9000);
    return () => clearInterval(iv);
  }, [minimized]);

  // React whenever Riya taps ANY button anywhere in the universe!
  useEffect(() => {
    if (minimized) return undefined;
    const onAnyClick = (e) => {
      const btn = e.target.closest?.('button');
      if (!btn || btn.closest('.buddy-root') || btn.closest('.bottombar') || btn.closest('.topbar')) return;
      const now = Date.now();
      if (now - lastReactAt.current < 2200) return; // avoid spam on rapid taps
      lastReactAt.current = now;

      // Walk slightly closer to where she tapped!
      const clickPct = clampX((e.clientX / window.innerWidth) * 100 - 6);
      setXPct((cur) => {
        setFacing(clickPct >= cur ? 1 : -1);
        return clickPct;
      });
      setWalking(true);
      addTimer(() => setWalking(false), 950);
      performReaction();
    };
    document.addEventListener('click', onAnyClick, true);
    return () => document.removeEventListener('click', onAnyClick, true);
  }, [minimized]);

  const tapTeddy = (e) => {
    e.stopPropagation();
    lastReactAt.current = Date.now();
    sfx.sparkle();
    heartsBurst({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    performReaction();
  };

  if (minimized) {
    return (
      <motion.button
        className="buddy-mini glass buddy-root"
        initial={{ scale: 0, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => { sfx.sparkle(); setMinimized(false); setBubbleOpen(true); }}
        aria-label="Bring back Vipin's birthday teddy"
        title="Bring back Teddy 🧸🍦"
      >
        <span>🧸</span>
        <span className="buddy-mini-cone">🍦</span>
      </motion.button>
    );
  }

  return (
    <motion.div
      className="buddy-stage buddy-root"
      animate={{ left: `${xPct}%` }}
      transition={{ duration: walking ? 1.4 : 0.9, ease: [0.4, 0, 0.2, 1] }}
    >
      <AnimatePresence>
        {bubbleOpen && (
          <motion.div
            key={line}
            className="buddy-bubble glass"
            initial={{ opacity: 0, y: 14, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 230, damping: 20 }}
          >
            <p>{line}</p>
            <button
              className="buddy-hide"
              onClick={(e) => { e.stopPropagation(); sfx.click(); setMinimized(true); }}
              aria-label="Tuck teddy away"
              title="Tuck away"
            >
              <ChevronDown size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flying kiss animation */}
      <AnimatePresence>
        {kissId > 0 && action === 'kiss' && (
          <motion.div
            key={kissId}
            className="buddy-kiss"
            initial={{ opacity: 1, x: 20, y: -20, scale: 0.5 }}
            animate={{ opacity: [1, 1, 0], x: facing * 110, y: -110, scale: [0.6, 1.5, 1.8] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            aria-hidden="true"
          >
            💋💖
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className={`buddy-char ${walking ? 'is-walking' : ''} act-${action}`}
        animate={{ scale }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        whileHover={{ scale: scale * 1.07 }}
        whileTap={{ scale: scale * 0.94 }}
        onClick={tapTeddy}
        aria-label="Tap Vipin's birthday teddy holding chocolate ice cream"
      >
        <div className="buddy-flip" style={{ transform: `scaleX(${facing})` }}>
          <svg viewBox="0 0 155 168" className="buddy-svg" aria-hidden="true">
            <defs>
              <radialGradient id="fur" cx="42%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#dfa26c" />
                <stop offset="70%" stopColor="#b57442" />
                <stop offset="100%" stopColor="#8c5328" />
              </radialGradient>
              <radialGradient id="belly" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#fae0c3" />
                <stop offset="100%" stopColor="#e5bc91" />
              </radialGradient>
              <linearGradient id="hat" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff8fc7" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <radialGradient id="choco" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#7a4626" />
                <stop offset="65%" stopColor="#4f2912" />
                <stop offset="100%" stopColor="#321708" />
              </radialGradient>
              <linearGradient id="cone" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f6c782" />
                <stop offset="100%" stopColor="#c8893c" />
              </linearGradient>
            </defs>

            {/* Ground shadow */}
            <ellipse cx="68" cy="158" rx="44" ry="8" fill="rgba(11, 11, 43, 0.38)" />

            {/* Ears */}
            <g className="buddy-ear-l">
              <circle cx="38" cy="48" r="16" fill="url(#fur)" />
              <circle cx="38" cy="48" r="9" fill="#f7c8a8" />
            </g>
            <g className="buddy-ear-r">
              <circle cx="98" cy="48" r="16" fill="url(#fur)" />
              <circle cx="98" cy="48" r="9" fill="#f7c8a8" />
            </g>

            {/* Party Hat */}
            <g transform="translate(55, 4) rotate(-8 13 32)">
              <polygon points="14,6 2,38 28,38" fill="url(#hat)" />
              <path d="M8 22 L22 18 M5 31 L25 27" stroke="#ffe9a8" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
              <circle cx="14" cy="5" r="5.5" fill="#ffe9a8" />
            </g>

            {/* Walking Feet */}
            <g className="buddy-leg-l">
              <ellipse cx="49" cy="145" rx="14" ry="11" fill="url(#fur)" />
              <ellipse cx="49" cy="146" rx="8" ry="6" fill="#f7c8a8" />
            </g>
            <g className="buddy-leg-r">
              <ellipse cx="87" cy="145" rx="14" ry="11" fill="url(#fur)" />
              <ellipse cx="87" cy="146" rx="8" ry="6" fill="#f7c8a8" />
            </g>

            {/* Body */}
            <g className="buddy-torso">
              <ellipse cx="68" cy="118" rx="34" ry="32" fill="url(#fur)" />
              <ellipse cx="68" cy="120" rx="21" ry="21" fill="url(#belly)" />

              {/* Cute Pink Bowtie */}
              <g transform="translate(68, 99)">
                <polygon points="0,0 -12,-6 -12,6" fill="#ff79be" />
                <polygon points="0,0 12,-6 12,6" fill="#ff79be" />
                <circle cx="0" cy="0" r="3.8" fill="#ffd6f0" />
              </g>

              {/* Head */}
              <circle cx="68" cy="68" r="34" fill="url(#fur)" />
              <ellipse cx="68" cy="77" rx="15" ry="11.5" fill="url(#belly)" />
              <ellipse cx="68" cy="72.5" rx="5.5" ry="4" fill="#3b1f12" />
              <path d="M62 80 Q68 86 74 80" fill="none" stroke="#3b1f12" strokeWidth="2.3" strokeLinecap="round" />

              {/* Blushing cheeks (glow brighter on blush action!) */}
              <ellipse className="buddy-blush" cx="46" cy="74" rx="7" ry="4.2" fill="#ff5fae" />
              <ellipse className="buddy-blush" cx="90" cy="74" rx="7" ry="4.2" fill="#ff5fae" />

              {/* Glossy eyes */}
              <g className="buddy-eyes">
                <circle cx="54" cy="64" r="4.6" fill="#1e100a" />
                <circle cx="52.4" cy="62.2" r="1.7" fill="#fff" />
                <circle cx="82" cy="64" r="4.6" fill="#1e100a" />
                <circle cx="80.4" cy="62.2" r="1.7" fill="#fff" />
              </g>

              {/* Left arm */}
              <g className="buddy-wave">
                <ellipse cx="34" cy="108" rx="11" ry="16" transform="rotate(32 34 108)" fill="url(#fur)" />
              </g>

              {/* Right arm holding Chocolate Ice Cream Cone */}
              <g className="buddy-cone-arm">
                <polygon points="105,103 130,103 117.5,137" fill="url(#cone)" stroke="#a86d28" strokeWidth="1.2" />
                <path d="M109 111 L126 111 M111 119 L124 119 M114 127 L121 127" stroke="#a86d28" strokeWidth="1" opacity="0.55" />
                {/* Double Chocolate Scoop */}
                <circle cx="117.5" cy="95" r="15" fill="url(#choco)" />
                <circle cx="117.5" cy="82" r="11.5" fill="url(#choco)" />
                <path d="M106 94 Q109 103 113 97 Q117.5 106 122 97 Q126 102 129 94" fill="none" stroke="#2c1205" strokeWidth="2.5" strokeLinecap="round" />
                <ellipse cx="112" cy="78" rx="3.2" ry="1.8" fill="#a86b43" opacity="0.65" transform="rotate(-20 112 78)" />
                {/* Sprinkles */}
                <circle cx="111" cy="91" r="1.6" fill="#ff8fc7" />
                <circle cx="124" cy="90" r="1.6" fill="#ffe27a" />
                <circle cx="117.5" cy="86" r="1.6" fill="#c4a7ff" />
                <circle cx="122" cy="80" r="1.5" fill="#ffffff" />
                {/* Cherry */}
                <circle cx="117.5" cy="69.5" r="4.2" fill="#ff3b7f" />
                <circle cx="116.2" cy="68.3" r="1.3" fill="#ffd6e7" />
                {/* Paw */}
                <ellipse cx="104" cy="112" rx="11" ry="13" transform="rotate(-24 104 112)" fill="url(#fur)" />
              </g>
            </g>
          </svg>
        </div>
      </motion.button>
    </motion.div>
  );
}
