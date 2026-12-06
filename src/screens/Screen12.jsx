import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burst } from '../utils/confetti';
import './Screen12.css';

export default function Screen12() {
  const { fortunes } = siteConfig;
  const [cracked, setCracked] = useState(false);
  const [fortune, setFortune] = useState('');
  const [count, setCount] = useState(0);

  const crack = () => {
    if (cracked) return;
    sfx.crack();
    setTimeout(() => sfx.sparkle(), 180);
    const next = fortunes[Math.floor(Math.random() * fortunes.length)];
    setFortune(next);
    setCracked(true);
    setCount((c) => c + 1);
    burst({ x: 0.5, y: 0.55 }, { particleCount: 45, spread: 65 });
  };

  const another = () => {
    sfx.click();
    setCracked(false);
  };

  return (
    <div className="screen-inner s12">
      <div className="screen-head">
        <div className="eyebrow">Screen 12</div>
        <h2 className="screen-title">Your <span className="gradient-text">Fortune</span></h2>
        <p className="screen-sub">Tap the magic cookie to crack it open and read a sweet birthday prediction.</p>
      </div>

      <div className="s12-stage">
        <button className="s12-cookie-btn" onClick={crack} aria-label="Crack the fortune cookie" disabled={cracked}>
          <motion.div
            className="s12-half left"
            animate={cracked ? { x: -72, y: 14, rotate: -28 } : { x: 0, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 14 }}
          />
          <motion.div
            className="s12-half right"
            animate={cracked ? { x: 72, y: 14, rotate: 28 } : { x: 0, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 14 }}
          />
          {!cracked && <span className="s12-spark">✦</span>}
        </button>

        <AnimatePresence mode="wait">
          {cracked ? (
            <motion.div
              key={count}
              className="s12-slip"
              initial={{ opacity: 0, y: -30, scaleX: 0.3 }}
              animate={{ opacity: 1, y: 0, scaleX: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 150, damping: 16 }}
            >
              <span className="s12-slip-tag">✦ BIRTHDAY FORTUNE ✦</span>
              <p>“{fortune}”</p>
              <span className="s12-lucky">Lucky numbers: 17 · 12 · 23</span>
            </motion.div>
          ) : (
            <motion.p key="prompt" className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Sparkles size={15} /> Tap the golden cookie to crack it open
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {cracked && (
        <button className="btn btn--small" onClick={another}>
          <RotateCcw size={15} /> Crack another cookie
        </button>
      )}
    </div>
  );
}
