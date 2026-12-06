import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { burst, sideCannons } from '../utils/confetti';
import { sfx } from '../utils/audio';
import './Screen04.css';

const EMOJI = ['💖','🌸','✨','🌙','🦋','🍓','🌷','💫','🎀','🌈','🍭','🕊️','💎','🌻','🪐','🧸','💌','🔮','🌟','🍰','🫶','🎠','👑'];

export default function Screen04() {
  const { compliments, complimentsFinale } = siteConfig;
  const [opened, setOpened] = useState([]);
  const [active, setActive] = useState(null);
  const celebrated = useRef(false);

  const reveal = (i) => {
    sfx.reveal();
    setActive(i);
    setOpened((o) => {
      if (o.includes(i)) return o;
      const n = [...o, i];
      if (n.length === compliments.length && !celebrated.current) {
        celebrated.current = true;
        setTimeout(() => { sfx.win(); sideCannons(2200); burst(); }, 500);
      }
      return n;
    });
  };

  const done = opened.length === compliments.length;

  return (
    <div className="screen-inner s04">
      <div className="screen-head">
        <div className="eyebrow">Screen 04</div>
        <h2 className="screen-title">23 Things I Love <span className="gradient-text">About You</span></h2>
      </div>

      <div className="s04-layout">
        <aside className="s04-panel glass">
          <div className="s04-count"><strong>{opened.length}</strong>/{compliments.length} <span>revealed</span></div>
          <div className="s04-bar"><motion.i animate={{ width: `${(opened.length / compliments.length) * 100}%` }} /></div>
          <div className="s04-read" aria-live="polite">
            <AnimatePresence mode="wait">
              {active === null ? (
                <motion.p key="hint" className="s04-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Tap any card to flip it and reveal a little truth about you ✨</motion.p>
              ) : (
                <motion.div key={active} initial={{ opacity: 0, y: 18, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
                  <div className="s04-emoji">{EMOJI[active % EMOJI.length]}</div>
                  <div className="s04-no">Reason №{active + 1}</div>
                  <p className="s04-quote">{compliments[active]}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {done && <motion.p className="s04-finale" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>{complimentsFinale}</motion.p>}
        </aside>

        <div className="s04-grid">
          {compliments.map((c, i) => {
            const isOpen = opened.includes(i);
            return (
              <motion.button
                key={i}
                className={`s04-card ${isOpen ? 'open' : ''} ${active === i ? 'active' : ''}`}
                initial={{ opacity: 0, y: 24, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.15 + i * 0.03 }}
                whileHover={{ y: -4, rotate: i % 2 ? 2 : -2 }} whileTap={{ scale: 0.92 }}
                onClick={() => reveal(i)}
                aria-label={`Reason ${i + 1}${isOpen ? ': ' + c : ''}`}
              >
                <span className="s04-face s04-front">{i + 1}</span>
                <span className="s04-face s04-back">{EMOJI[i % EMOJI.length]}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
