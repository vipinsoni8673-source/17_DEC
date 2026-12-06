import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, RotateCcw } from 'lucide-react';
import HiddenStar from '../components/HiddenStar';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burst } from '../utils/confetti';
import './Screen08.css';

export default function Screen08() {
  const { wishes } = siteConfig;
  const [released, setReleased] = useState([]);
  const [floating, setFloating] = useState([]);
  const [shaking, setShaking] = useState(false);

  const releaseWish = () => {
    const remaining = wishes.map((_, i) => i).filter((i) => !released.includes(i));
    if (remaining.length === 0) {
      sfx.win();
      burst({ x: 0.5, y: 0.5 });
      return;
    }
    const idx = remaining[Math.floor(Math.random() * remaining.length)];
    sfx.sparkle();
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
    setReleased((r) => [idx, ...r]);
    const id = Date.now() + Math.random();
    setFloating((f) => [...f, { id, text: wishes[idx], dx: (Math.random() - 0.5) * 140 }]);
    setTimeout(() => setFloating((f) => f.filter((x) => x.id !== id)), 2600);
    if (remaining.length === 1) setTimeout(() => { sfx.win(); burst({ x: 0.5, y: 0.45 }); }, 400);
  };

  const resetJar = () => { sfx.click(); setReleased([]); };
  const left = wishes.length - released.length;

  return (
    <div className="screen-inner s08">
      <HiddenStar id="h3" style={{ left: '7%', top: '14%' }} />
      <div className="screen-head">
        <div className="eyebrow">Screen 08</div>
        <h2 className="screen-title">A Jar Full of <span className="gradient-text">Wishes</span></h2>
        <p className="screen-sub">Tap the glowing jar to let a birthday wish float out into the night sky.</p>
      </div>

      <div className="s08-layout">
        <div className="s08-jar-wrap">
          <div className="s08-floaters" aria-hidden="true">
            <AnimatePresence>
              {floating.map((f) => (
                <motion.div
                  key={f.id}
                  className="s08-firefly-note"
                  initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 1, 0], y: -210, x: f.dx, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.4, ease: 'easeOut' }}
                >
                  ✨
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            className={`s08-jar ${shaking ? 'shake' : ''}`}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={releaseWish}
            aria-label="Release a wish from the jar"
          >
            <span className="s08-lid" />
            <span className="s08-neck" />
            <div className="s08-body">
              <span className="s08-glow" />
              {Array.from({ length: Math.max(left, 1) }).map((_, i) => (
                <span
                  key={i}
                  className="s08-orb"
                  style={{
                    left: `${18 + ((i * 29) % 64)}%`,
                    bottom: `${14 + ((i * 23) % 58)}%`,
                    animationDelay: `${i * 0.35}s`,
                  }}
                />
              ))}
              <span className="s08-label">{left > 0 ? `${left} left` : 'All free ✨'}</span>
            </div>
          </motion.button>

          <div className="s08-btns">
            <button className="btn btn--small" onClick={releaseWish}>
              <Sparkles size={15} /> {left > 0 ? 'Release a wish' : 'Celebrate!'}
            </button>
            {released.length > 0 && (
              <button className="btn btn--small btn--ghost" onClick={resetJar}>
                <RotateCcw size={14} /> Refill jar
              </button>
            )}
          </div>
        </div>

        <div className="s08-list glass" aria-live="polite">
          <h3>Released Wishes ({released.length}/{wishes.length})</h3>
          {released.length === 0 ? (
            <p className="s08-empty">The jar is humming with warm light… tap it to set the first wish free ✨</p>
          ) : (
            <ul>
              <AnimatePresence initial={false}>
                {released.map((idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, y: -14, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                  >
                    <span>🌟</span> {wishes[idx]}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
