import { useState } from 'react';
import { motion } from 'framer-motion';
import HiddenStar from '../components/HiddenStar';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burstAt } from '../utils/confetti';
import './Screen02.css';

export default function Screen02() {
  const { intro, name } = siteConfig;
  const [liked, setLiked] = useState([]);
  const [imgOk, setImgOk] = useState(!!intro.portrait);

  const toggle = (t, e) => {
    sfx.sparkle();
    if (!liked.includes(t)) burstAt(e.clientX, e.clientY, { particleCount: 22, scalar: 0.7, spread: 50 });
    setLiked((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  };

  return (
    <div className="screen-inner s02">
      <HiddenStar id="h1" style={{ right: '8%', top: '10%' }} />
      <motion.div className="s02-portrait" initial={{ opacity: 0, scale: 0.7, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
        <span className="s02-halo" />
        <span className="s02-orbit o1"><i>✦</i></span>
        <span className="s02-orbit o2"><i>♥</i></span>
        <span className="s02-orbit o3"><i>✧</i></span>
        <div className="s02-frame">
          {imgOk ? (
            <img src={intro.portrait} alt={name} onError={() => setImgOk(false)} />
          ) : (
            <div className="s02-mono">
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <defs><linearGradient id="s02g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb3d9" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs>
                <path d="M30 195c4-44 34-64 70-64s66 20 70 64z" fill="url(#s02g)" opacity=".55" />
                <circle cx="100" cy="82" r="38" fill="url(#s02g)" opacity=".75" />
                <path d="M62 44l11 14 15-18 12 18 15-18 11 14 7-24-14 6-9-14-10 12-10-14-10 14-9-12-9 14-14-6z" fill="#ffe9a8" opacity=".95" transform="translate(0,-8) scale(1)" />
              </svg>
              <span className="s02-letter">{name[0]}</span>
            </div>
          )}
        </div>
      </motion.div>

      <motion.div className="s02-card glass" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.7 }}>
        <div className="eyebrow">Screen 02 · Meet the star</div>
        <h2 className="s02-title">{intro.title.split(' ').slice(0, -1).join(' ')} <span className="gradient-text">{intro.title.split(' ').slice(-1)}</span></h2>
        <div className="s02-text">
          {intro.paragraphs.map((p, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.35 }}>{p}</motion.p>
          ))}
        </div>
        <div className="s02-traits">
          {intro.traits.map((t, i) => (
            <motion.button
              key={t}
              className={`s02-chip ${liked.includes(t) ? 'on' : ''}`}
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.3 + i * 0.09 }}
              whileHover={{ y: -3 }} whileTap={{ scale: 0.92 }}
              onClick={(e) => toggle(t, e)}
              aria-pressed={liked.includes(t)}
            >
              {liked.includes(t) ? '💖' : '✦'} {t}
            </motion.button>
          ))}
        </div>
        <p className="hint">Tap the words that feel true ✨ ({liked.length}/{intro.traits.length})</p>
      </motion.div>
    </div>
  );
}
