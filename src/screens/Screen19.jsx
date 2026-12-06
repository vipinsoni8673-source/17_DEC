import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { load, save } from '../utils/storage';
import { sfx } from '../utils/audio';
import { burst } from '../utils/confetti';
import './Screen19.css';

// 10 stars arranged in a gentle celestial heart-arc
const POINTS = [
  [50, 26], [34, 15], [18, 24], [14, 44], [27, 64],
  [50, 82], [73, 64], [86, 44], [82, 24], [66, 15],
];

export default function Screen19() {
  const { stars, constellationFinale } = siteConfig;
  const [lit, setLit] = useState([]);
  const [active, setActive] = useState(null); // { type: 'base'|'user', idx, text }
  const [userStars, setUserStars] = useState(() => load('userStars', []));
  const [wishText, setWishText] = useState('');
  const [shooting, setShooting] = useState(null);

  const tapStar = (i) => {
    sfx.sparkle();
    setActive({ type: 'base', idx: i, text: stars[i] });
    if (!lit.includes(i)) {
      const next = [...lit, i];
      setLit(next);
      if (next.length === stars.length) {
        setTimeout(() => { sfx.win(); burst({ x: 0.5, y: 0.5 }); }, 300);
      }
    }
  };

  const launchStar = (e) => {
    e.preventDefault();
    const clean = wishText.trim();
    if (!clean) return;
    sfx.whoosh();
    setTimeout(() => sfx.sparkle(), 260);
    const x = 10 + Math.random() * 80;
    const y = 10 + Math.random() * 72;
    const created = { id: Date.now(), x, y, text: clean };
    setShooting(created);
    setWishText('');
    setTimeout(() => {
      const next = [...userStars, created].slice(-12);
      setUserStars(next);
      save('userStars', next);
      setActive({ type: 'user', idx: created.id, text: clean });
      setShooting(null);
    }, 850);
  };

  const allLit = lit.length === stars.length;

  return (
    <div className="screen-inner s19">
      <div className="screen-head">
        <div className="eyebrow">Screen 19</div>
        <h2 className="screen-title">Written in the <span className="gradient-text">Stars</span></h2>
        <p className="screen-sub">Tap the constellation stars to light them up — or launch your own shooting star wish into the sky.</p>
      </div>

      <div className="s19-sky glass">
        <svg viewBox="0 0 100 96" className="s19-svg" aria-label="Interactive star constellation">
          {POINTS.map(([x, y], i) => {
            const [nx, ny] = POINTS[(i + 1) % POINTS.length];
            const showLine = lit.includes(i) && lit.includes((i + 1) % POINTS.length);
            return (
              <line key={`l${i}`} x1={x} y1={y} x2={nx} y2={ny} className={`s19-edge ${showLine ? 'lit' : ''}`} />
            );
          })}
          {POINTS.map(([x, y], i) => {
            const isLit = lit.includes(i);
            const isActive = active?.type === 'base' && active.idx === i;
            return (
              <g key={i} className="s19-node" onClick={() => tapStar(i)} role="button" tabIndex={0}
                 onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapStar(i)}
                 aria-label={`Star ${i + 1}`}>
                <circle cx={x} cy={y} r={isActive ? 5.6 : 4.2} className={`s19-halo ${isLit ? 'lit' : ''}`} />
                <circle cx={x} cy={y} r={isActive ? 2.6 : 2} className={`s19-star ${isLit ? 'lit' : ''}`} />
              </g>
            );
          })}

          {userStars.map((u) => {
            const isActive = active?.type === 'user' && active.idx === u.id;
            return (
              <g key={u.id} className="s19-node" onClick={() => { sfx.sparkle(); setActive({ type: 'user', idx: u.id, text: u.text }); }} role="button" tabIndex={0} aria-label={`Your wish star: ${u.text}`}>
                <circle cx={u.x} cy={u.y} r={isActive ? 5.5 : 4} className="s19-user-halo" />
                <circle cx={u.x} cy={u.y} r={isActive ? 2.7 : 2.1} className="s19-user-star" />
              </g>
            );
          })}

          {shooting && (
            <motion.line
              x1={4} y1={90} x2={shooting.x} y2={shooting.y}
              stroke="#ffe27a" strokeWidth="1.2" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
            />
          )}
        </svg>
        <span className="s19-count pill">{lit.length}/{stars.length} lit{userStars.length > 0 ? ` · +${userStars.length} yours` : ''}</span>
      </div>

      <div className="s19-read glass" aria-live="polite">
        <AnimatePresence mode="wait">
          {!active ? (
            <motion.p key="h" className="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              ✦ Tap any glowing star above — or add your own below
            </motion.p>
          ) : (
            <motion.div key={`${active.type}-${active.idx}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {active.type === 'user' && <span className="s19-badge">🌠 Your Wish Star</span>}
              <p className="s19-msg">“{active.text}”</p>
              {allLit && active.type === 'base' && <p className="s19-finale">{constellationFinale}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form className="s19-form" onSubmit={launchStar}>
        <input
          type="text"
          className="s19-input glass"
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          placeholder="Write a wish & launch a shooting star…"
          maxLength={90}
          aria-label="Write a wish to launch a shooting star"
        />
        <button type="submit" className="btn btn--small" disabled={!wishText.trim()}>
          <Send size={14} /> Launch 🌠
        </button>
      </form>
    </div>
  );
}
