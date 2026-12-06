import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import HiddenStar from '../components/HiddenStar';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import './Screen20.css';

export default function Screen20() {
  const { tomorrows } = siteConfig;
  const [idx, setIdx] = useState(0);
  const current = tomorrows[idx];

  const select = (i) => {
    sfx.click();
    setIdx(i);
  };

  return (
    <div className="screen-inner s20">
      <HiddenStar id="h5" style={{ left: '8%', top: '12%' }} />
      <div className="s20-clouds" aria-hidden="true">
        <span className="s20-cloud c1" />
        <span className="s20-cloud c2" />
        <span className="s20-cloud c3" />
      </div>

      <div className="screen-head">
        <div className="eyebrow">Screen 20</div>
        <h2 className="screen-title">A Thousand <span className="gradient-text">Tomorrows</span></h2>
        <p className="screen-sub">Slide through the days ahead to read the dreams waiting for you.</p>
      </div>

      <div className="s20-card glass">
        <div className="s20-day">Day <strong>{current.at}</strong></div>
        <div className="s20-wish" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4 }}
            >
              “{current.text}”
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="s20-slider-wrap" data-noswipe>
          <input
            type="range"
            min={0}
            max={tomorrows.length - 1}
            value={idx}
            onChange={(e) => select(Number(e.target.value))}
            aria-label="Choose a future day"
            className="s20-range"
          />
          <div className="s20-stops">
            {tomorrows.map((t, i) => (
              <button key={t.at} className={i === idx ? 'on' : ''} onClick={() => select(i)}>
                {t.at}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
