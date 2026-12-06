import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burstAt } from '../utils/confetti';
import './Screen13.css';

export default function Screen13() {
  const { gifts } = siteConfig;
  const [opened, setOpened] = useState([]);

  const openGift = (i, e) => {
    if (opened.includes(i)) return;
    sfx.reveal();
    burstAt(e.clientX, e.clientY, { particleCount: 55, spread: 70 });
    setOpened((o) => [...o, i]);
  };

  return (
    <div className="screen-inner s13">
      <div className="screen-head">
        <div className="eyebrow">Screen 13</div>
        <h2 className="screen-title">Three Mystery <span className="gradient-text">Gifts</span></h2>
        <p className="screen-sub">Tap each wrapped box to lift the lid and see what is waiting inside.</p>
      </div>

      <div className="s13-grid">
        {gifts.map((g, i) => {
          const isOpen = opened.includes(i);
          return (
            <div key={i} className={`s13-slot ${g.color}`}>
              <AnimatePresence mode="wait">
                {!isOpen ? (
                  <motion.button
                    key="box"
                    className="s13-box"
                    whileHover={{ y: -8, rotate: i === 1 ? 0 : i === 0 ? -3 : 3 }}
                    whileTap={{ scale: 0.94 }}
                    exit={{ scale: 1.15, opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    onClick={(e) => openGift(i, e)}
                    aria-label={`Open mystery gift ${i + 1}`}
                  >
                    <span className="s13-bow"><i /><i /></span>
                    <span className="s13-lid" />
                    <span className="s13-base">
                      <span className="s13-ribbon-v" />
                      <span className="s13-ribbon-h" />
                      <span className="s13-tag">Gift #{i + 1}</span>
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    key="reveal"
                    className="s13-reveal glass"
                    initial={{ opacity: 0, scale: 0.7, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 170, damping: 16 }}
                  >
                    <div className="s13-emoji">{g.emoji}</div>
                    <h3>{g.title}</h3>
                    <p>{g.message}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {opened.length > 0 && (
        <button className="btn btn--small btn--ghost" onClick={() => { sfx.click(); setOpened([]); }}>
          <RotateCcw size={15} /> Re-wrap gifts
        </button>
      )}
    </div>
  );
}
