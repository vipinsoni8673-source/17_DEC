import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burstAt } from '../utils/confetti';
import './Screen16.css';

const COLORS = ['#ff8fc7', '#c4a7ff', '#ffb3d9', '#93c5fd', '#f472b6', '#a78bfa', '#fda4af', '#d8b4fe'];

export default function Screen16() {
  const { balloons } = siteConfig;
  const [popped, setPopped] = useState([]);
  const [lastWish, setLastWish] = useState(null);

  const pop = (i, e) => {
    if (popped.includes(i)) return;
    sfx.pop();
    burstAt(e.clientX, e.clientY, { particleCount: 38, spread: 60 });
    setPopped((p) => [...p, i]);
    setLastWish({ i, text: balloons[i] });
  };

  return (
    <div className="screen-inner s16">
      <div className="screen-head">
        <div className="eyebrow">Screen 16</div>
        <h2 className="screen-title">If Wishes Could <span className="gradient-text">Fly</span></h2>
        <p className="screen-sub">Pop the floating balloons to catch the birthday wishes drifting inside them.</p>
      </div>

      <div className="s16-banner glass" aria-live="polite">
        <AnimatePresence mode="wait">
          {lastWish ? (
            <motion.p key={lastWish.i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              🎈 “{lastWish.text}”
            </motion.p>
          ) : (
            <motion.p key="empty" className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              Tap any balloon below ({popped.length}/{balloons.length} popped)
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="s16-sky">
        {balloons.map((wish, i) => {
          const isPopped = popped.includes(i);
          return (
            <div key={i} className="s16-slot">
              <AnimatePresence mode="wait">
                {!isPopped ? (
                  <motion.button
                    key="b"
                    className="s16-balloon"
                    style={{ '--c': COLORS[i % COLORS.length], animationDelay: `${i * 0.45}s` }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    exit={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={(e) => pop(i, e)}
                    aria-label={`Pop balloon ${i + 1}`}
                  >
                    <span className="s16-shine" />
                    <span className="s16-num">{i + 1}</span>
                    <span className="s16-string" />
                  </motion.button>
                ) : (
                  <motion.div
                    key="w"
                    className="s16-note glass"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    {wish}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {popped.length > 0 && (
        <button className="btn btn--small btn--ghost" onClick={() => { sfx.click(); setPopped([]); setLastWish(null); }}>
          <RotateCcw size={15} /> Release new balloons
        </button>
      )}
    </div>
  );
}
