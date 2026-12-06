import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import './Screen07.css';

export default function Screen07() {
  const { timeline } = siteConfig;
  const [active, setActive] = useState(0);

  return (
    <div className="screen-inner s07">
      <div className="screen-head">
        <div className="eyebrow">Screen 07</div>
        <h2 className="screen-title">Our <span className="gradient-text">Timeline</span></h2>
        <p className="screen-sub">Little constellations of time leading right up to today. Tap any milestone to highlight it.</p>
      </div>

      <div className="s07-line">
        <div className="s07-spine" aria-hidden="true" />
        {timeline.map((item, i) => {
          const side = i % 2 === 0 ? 'left' : 'right';
          const isLast = i === timeline.length - 1;
          const isActive = active === i;
          return (
            <motion.article
              key={i}
              className={`s07-item ${side} ${isActive ? 'active' : ''} ${isLast ? 'finale' : ''}`}
              initial={{ opacity: 0, x: side === 'left' ? -40 : 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 120, damping: 16 }}
            >
              <button
                className="s07-node"
                onClick={() => { sfx.sparkle(); setActive(i); }}
                aria-label={`Milestone ${i + 1}: ${item.title}`}
              >
                {isLast ? <Sparkles size={16} /> : <span>{i + 1}</span>}
              </button>
              <button className="s07-card glass" onClick={() => { sfx.click(); setActive(i); }}>
                <span className="s07-date">{item.date}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </button>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
