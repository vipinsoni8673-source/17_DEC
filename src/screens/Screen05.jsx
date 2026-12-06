import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';
import LetterAnimation from '../components/LetterAnimation';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { heartsBurst } from '../utils/confetti';
import './Screen05.css';

export default function Screen05() {
  const { letter, name } = siteConfig;
  const [stage, setStage] = useState('closed'); // closed | opening | open
  const [typed, setTyped] = useState(false);

  const openIt = () => {
    if (stage !== 'closed') return;
    sfx.reveal();
    setStage('opening');
    setTimeout(() => setStage('open'), 1700);
  };
  const fold = () => { sfx.click(); setTyped(false); setStage('closed'); };

  return (
    <div className="screen-inner s05">
      <div className="screen-head">
        <div className="eyebrow">Screen 05</div>
        <h2 className="screen-title">A Letter <span className="gradient-text">for You</span></h2>
        <p className="screen-sub">{stage === 'closed' ? 'Something is waiting inside. Tap the heart seal to open it.' : stage === 'opening' ? 'Opening…' : `Written just for ${name}.`}</p>
      </div>

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div key="env" className="s05-stage" exit={{ opacity: 0, y: 60, scale: 0.9 }} transition={{ duration: 0.5 }}>
            <div className={`s05-env ${stage}`}>
              <div className="s05-back" />
              <motion.div className="s05-paper" animate={{ y: stage === 'opening' ? -110 : 0 }} transition={{ delay: 0.7, duration: 0.9, ease: 'easeOut' }}>
                <span /><span /><span /><span className="short" />
              </motion.div>
              <div className="s05-front" />
              <motion.div
                className="s05-flap"
                animate={stage === 'opening' ? { rotateX: 180, zIndex: 0 } : { rotateX: 0, zIndex: 4 }}
                transition={{ duration: 0.7, zIndex: { delay: stage === 'opening' ? 0.3 : 0, duration: 0 } }}
              />
              <button className={`s05-seal ${stage}`} onClick={openIt} aria-label="Open the envelope">
                <Heart size={24} fill="currentColor" />
              </button>
            </div>
            <p className="hint s05-tap">{stage === 'closed' ? '✦ tap the seal ✦' : ''}</p>
          </motion.div>
        ) : (
          <motion.div key="letter" className="s05-sheet" initial={{ opacity: 0, y: 80, rotateX: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 16 }}>
            <div className="s05-sheet-inner">
              <div className="s05-to">{letter.to}</div>
              <LetterAnimation paragraphs={letter.paragraphs} speed={16} pause={320} onDone={() => { if (!typed) { setTyped(true); heartsBurst({ x: 0.5, y: 0.7 }); } }} className="s05-body" />
              <motion.div className="s05-sign" initial={{ opacity: 0 }} animate={{ opacity: typed ? 1 : 0 }} transition={{ duration: 1 }}>
                <span>{letter.signoff}</span>
                <strong>{siteConfig.senderName} ♡</strong>
              </motion.div>
            </div>
            <button className="btn btn--ghost btn--small s05-fold" onClick={fold}><RotateCcw size={15} /> Fold it back</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
