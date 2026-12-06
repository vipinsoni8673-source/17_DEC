import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Feather } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import './Screen17.css';

export default function Screen17() {
  const { pages, signature } = siteConfig.neverSaid;
  const [page, setPage] = useState(0);

  const turn = (dir) => {
    const next = page + dir;
    if (next < 0 || next >= pages.length) return;
    sfx.click();
    setPage(next);
  };

  return (
    <div className="screen-inner s17">
      <div className="screen-head">
        <div className="eyebrow">Screen 17</div>
        <h2 className="screen-title">Things I Never <span className="gradient-text">Said</span></h2>
        <p className="screen-sub">A quiet handwritten note, one page at a time.</p>
      </div>

      <div className="s17-book">
        <div className="s17-page">
          <div className="s17-header">
            <Feather size={18} />
            <span>Page {page + 1} of {pages.length}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              className="s17-lines"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
            >
              {pages[page].map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.2 }}
                >
                  {line}
                </motion.p>
              ))}
              {page === pages.length - 1 && (
                <motion.div className="s17-sig" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
                  {signature}
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="s17-controls">
            <button className="s17-turn" onClick={() => turn(-1)} disabled={page === 0}>
              <ChevronLeft size={16} /> Previous page
            </button>
            <div className="s17-dots">
              {pages.map((_, i) => (
                <button key={i} className={i === page ? 'on' : ''} onClick={() => { sfx.click(); setPage(i); }} aria-label={`Page ${i + 1}`} />
              ))}
            </div>
            <button className="s17-turn" onClick={() => turn(1)} disabled={page === pages.length - 1}>
              Next page <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
