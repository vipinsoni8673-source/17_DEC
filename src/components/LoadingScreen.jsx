import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';

export default function LoadingScreen({ onDone }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let alive = true;
    const start = performance.now();
    const fontsReady = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    const tick = () => {
      if (!alive) return;
      const p = Math.min(100, ((performance.now() - start) / 2200) * 100);
      setPct(p);
      if (p < 100) requestAnimationFrame(tick);
      else fontsReady.then(() => alive && setTimeout(onDone, 250));
    };
    requestAnimationFrame(tick);
    return () => { alive = false; };
  }, [onDone]);

  return (
    <motion.div className="loader" exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }} transition={{ duration: 0.7 }}>
      <div className="loader-orb">
        <span className="loader-ring r1" />
        <span className="loader-ring r2" />
        <motion.span className="loader-star" animate={{ scale: [1, 1.2, 1], rotate: [0, 12, 0] }} transition={{ duration: 2, repeat: Infinity }}>✦</motion.span>
      </div>
      <h1 className="loader-title">{siteConfig.projectTitle}</h1>
      <p className="loader-sub">Gathering stardust{'.'.repeat(1 + (Math.floor(pct / 12) % 3))}</p>
      <div className="loader-bar"><div style={{ width: `${pct}%` }} /></div>
    </motion.div>
  );
}
