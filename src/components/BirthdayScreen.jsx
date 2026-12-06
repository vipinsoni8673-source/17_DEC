import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { siteConfig } from '../config/siteConfig';
import { daysUntil } from '../utils/helpers';
import { burst, heartsBurst } from '../utils/confetti';
import { sfx } from '../utils/audio';
import './BirthdayScreen.css';

const ORBIT_PHOTOS = ['./photos/photo2.jpg', './photos/photo4.jpg', './photos/photo6.jpg', './photos/photo8.jpg'];

export default function BirthdayScreen() {
  const { next } = useApp();
  const [gi, setGi] = useState(0);
  const coverRef = useRef(null);
  const { name, birthday, greetings, heroCover } = siteConfig;
  const days = daysUntil(birthday);
  const monthName = new Date(2000, birthday.month - 1, 1).toLocaleString('en', { month: 'long' });

  useEffect(() => {
    const t = setInterval(() => setGi((g) => (g + 1) % greetings.length), 3800);
    return () => clearInterval(t);
  }, [greetings.length]);

  useEffect(() => {
    const onMove = (e) => {
      if (!coverRef.current) return;
      const dx = (e.clientX / window.innerWidth - 0.5) * -18;
      const dy = (e.clientY / window.innerHeight - 0.5) * -14;
      coverRef.current.style.transform = `scale(1.08) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const stardust = (e) => {
    sfx.sparkle();
    burst({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }, { particleCount: 75, scalar: 0.95 });
    heartsBurst({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
  };

  return (
    <div className="screen-inner s01">
      {heroCover && (
        <div className="s01-cover" aria-hidden="true">
          <img ref={coverRef} src={heroCover} alt="" />
          <div className="s01-cover-scrim" />
          <div className="s01-bokeh b1" />
          <div className="s01-bokeh b2" />
          <div className="s01-bokeh b3" />
        </div>
      )}

      <div className="s01-universe" aria-hidden="true">
        <span className="s01-ring r1"><i /></span>
        <span className="s01-ring r2"><i /></span>
        <span className="s01-ring r3"><i /></span>
        {ORBIT_PHOTOS.map((src, idx) => (
          <motion.div
            key={src}
            className={`s01-orb-photo p${idx + 1}`}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 0.92, scale: 1 }}
            transition={{ delay: 0.8 + idx * 0.16, type: 'spring', stiffness: 100 }}
          >
            <img src={src} alt="" />
          </motion.div>
        ))}
      </div>

      <motion.div className="s01-content" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        {heroCover && (
          <div className="s01-mobile-card">
            <img src={heroCover} alt="Riya and Vipin" />
          </div>
        )}
        <div className="s01-badge glass">✦ {birthday.day} {monthName} · A Little Universe ✦</div>
        <motion.div className="s01-hb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          Happy Birthday
        </motion.div>
        <h1 className="s01-name" aria-label={name}>
          {name.split('').map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 60, rotate: -12 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ delay: 0.45 + i * 0.12, type: 'spring', stiffness: 160, damping: 12 }}
            >
              <span className="s01-letter gradient-text" style={{ animationDelay: `${i * 0.35}s` }}>{ch}</span>
            </motion.span>
          ))}
          <span className="s01-spark">✨</span>
        </h1>

        <div className="s01-greet" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.p key={gi} initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.6 }}>
              {greetings[gi]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="pill s01-count">
          {days === 0 ? '🎉 Today is the day!' : `🌙 ${days} sleep${days === 1 ? '' : 's'} until ${birthday.day} ${monthName}`}
        </div>

        <div className="s01-actions">
          <button className="btn" onClick={() => { sfx.nav(); next(); }}>
            Begin the journey <ChevronRight size={18} />
          </button>
          <button className="btn btn--ghost" onClick={stardust}>
            <Sparkles size={17} /> Sprinkle stardust
          </button>
        </div>
      </motion.div>
    </div>
  );
}
