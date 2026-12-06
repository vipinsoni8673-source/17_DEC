import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import HiddenStar from '../components/HiddenStar';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import './Screen15.css';

export default function Screen15() {
  const { mirror, name } = siteConfig;
  const [idx, setIdx] = useState(-1);
  const [shimmer, setShimmer] = useState(0);

  const gaze = () => {
    sfx.sparkle();
    setShimmer((s) => s + 1);
    setIdx((i) => (i + 1) % mirror.length);
  };

  return (
    <div className="screen-inner s15">
      <HiddenStar id="h4" style={{ right: '7%', bottom: '12%' }} />
      <div className="screen-head">
        <div className="eyebrow">Screen 15</div>
        <h2 className="screen-title">The Magic <span className="gradient-text">Mirror</span></h2>
        <p className="screen-sub">Tap the enchanted glass to see what it reflects back at {name}.</p>
      </div>

      <motion.button className="s15-mirror" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={gaze} aria-label="Tap the magic mirror">
        <span className="s15-crown">✦ ✧ ✦</span>
        <div className="s15-glass">
          <motion.span key={shimmer} className="s15-sweep" initial={{ x: '-140%' }} animate={{ x: '220%' }} transition={{ duration: 1.1, ease: 'easeInOut' }} />
          <div className="s15-content" aria-live="polite">
            <AnimatePresence mode="wait">
              {idx < 0 ? (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <p className="s15-ask">Mirror, mirror on the wall…</p>
                  <span className="hint"><Sparkles size={14} /> tap to gaze inside</span>
                </motion.div>
              ) : (
                <motion.p
                  key={idx}
                  className="s15-quote"
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(8px)' }}
                  transition={{ duration: 0.55 }}
                >
                  “{mirror[idx]}”
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
        <span className="s15-base" />
      </motion.button>

      <button className="btn btn--small" onClick={gaze}>
        <Sparkles size={15} /> {idx < 0 ? 'Ask the mirror' : 'Reveal another reflection'}
      </button>
    </div>
  );
}
