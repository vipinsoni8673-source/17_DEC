import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burstAt } from '../utils/confetti';
import './Screen18.css';

const FLOWERS = ['🌸', '🌺', '🌷', '🌹', '🌼', '🌻', '🪷', '💐', '🪻'];

export default function Screen18() {
  const { garden } = siteConfig;
  const [bloomed, setBloomed] = useState([]);
  const [active, setActive] = useState(null);

  const pickFlower = (i, e) => {
    sfx.sparkle();
    setActive(i);
    if (!bloomed.includes(i)) {
      burstAt(e.clientX, e.clientY, { particleCount: 24, spread: 50, scalar: 0.75 });
      setBloomed((b) => [...b, i]);
    }
  };

  return (
    <div className="screen-inner s18">
      <div className="screen-head">
        <div className="eyebrow">Screen 18</div>
        <h2 className="screen-title">A Garden of <span className="gradient-text">Compliments</span></h2>
        <p className="screen-sub">Tap each flower to help it bloom and read the compliment tucked inside its petals.</p>
      </div>

      <div className="s18-quote glass" aria-live="polite">
        <AnimatePresence mode="wait">
          {active === null ? (
            <motion.p key="hint" className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              🌱 {bloomed.length}/{garden.length} flowers in bloom — tap one below!
            </motion.p>
          ) : (
            <motion.p key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {FLOWERS[active % FLOWERS.length]} “{garden[active]}”
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="s18-meadow">
        {garden.map((_, i) => {
          const isOpen = bloomed.includes(i);
          return (
            <motion.button
              key={i}
              className={`s18-flower ${isOpen ? 'bloom' : ''} ${active === i ? 'active' : ''}`}
              whileHover={{ y: -6, scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={(e) => pickFlower(i, e)}
              aria-label={`Bloom flower ${i + 1}`}
            >
              <span className="s18-head">{isOpen ? FLOWERS[i % FLOWERS.length] : '🌷'}</span>
              <span className="s18-stem"><i /><i /></span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
