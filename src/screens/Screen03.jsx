import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { daysUntil, nextBirthday } from '../utils/helpers';
import { burst } from '../utils/confetti';
import { sfx } from '../utils/audio';
import HiddenStar from '../components/HiddenStar';
import './Screen03.css';

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Screen03() {
  const { birthday, calendar } = siteConfig;
  const date = useMemo(() => nextBirthday(birthday), [birthday]);
  const year = date.getFullYear();
  const first = new Date(year, birthday.month - 1, 1).getDay();
  const total = new Date(year, birthday.month, 0).getDate();
  const monthName = date.toLocaleString('en', { month: 'long' });
  const weekday = date.toLocaleString('en', { weekday: 'long' });
  const days = daysUntil(birthday);
  const [note, setNote] = useState(calendar.note);
  const [noteKey, setNoteKey] = useState(0);

  const pickDay = (d, e) => {
    if (d === birthday.day) {
      sfx.win();
      burst({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }, { particleCount: 120 });
      setNote(`✨ ${weekday}, ${birthday.day} ${monthName} ${year} — the most important date in this whole calendar.`);
    } else {
      sfx.click();
      setNote(calendar.funDays[d] || `Just a lovely ordinary day… but the ${birthday.day}th is the one that matters. 💖`);
    }
    setNoteKey((k) => k + 1);
  };

  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  return (
    <div className="screen-inner s03">
      <HiddenStar id="h2" style={{ left: '5%', bottom: '8%' }} />
      <motion.div className="s03-big" initial={{ opacity: 0, rotate: -8, y: -30 }} animate={{ opacity: 1, rotate: -3, y: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
        <div className="s03-big-top">{monthName} {year}</div>
        <motion.div className="s03-big-num" initial={{ rotateX: -90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.5, duration: 0.9, type: 'spring' }}>{birthday.day}</motion.div>
        <div className="s03-big-day">{weekday}</div>
        <div className="s03-big-count">{days === 0 ? '🎉 It\'s today!' : `${days} days to go`}</div>
        <span className="s03-hole h1" /><span className="s03-hole h2" />
      </motion.div>

      <div className="s03-cal glass">
        <div className="s03-rings"><i /><i /><i /><i /><i /></div>
        <div className="eyebrow" style={{ textAlign: 'center' }}>Screen 03</div>
        <h2 className="s03-title">{calendar.title}</h2>
        <div className="s03-grid" role="grid" aria-label={`${monthName} ${year}`}>
          {WEEK.map((w, i) => <div key={i} className="s03-wd">{w}</div>)}
          {cells.map((d, i) =>
            d === null ? <span key={`b${i}`} /> : (
              <motion.button
                key={d}
                className={`s03-day ${d === birthday.day ? 'birthday' : ''}`}
                initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + d * 0.025 }}
                whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                onClick={(e) => pickDay(d, e)}
                aria-label={d === birthday.day ? `${d} ${monthName}, the birthday` : `${d} ${monthName}`}
              >
                {d === birthday.day ? (
                  <>
                    <svg className="s03-circle" viewBox="0 0 60 60" aria-hidden="true">
                      <motion.path d="M30 5C45 4 56 14 55 30c-1 16-13 26-27 25C14 54 4 42 6 28 8 14 20 6 36 8" fill="none" stroke="#ff5fae" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.2, duration: 1.2 }} />
                    </svg>
                    <span className="s03-cake">🎂</span>
                    {d}
                  </>
                ) : d}
              </motion.button>
            ),
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={noteKey} className="s03-note" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{note}</motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
