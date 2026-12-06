import { AnimatePresence, motion } from 'framer-motion';
import { Check, Gift, Lock, RotateCcw, X, Home } from 'lucide-react';
import { useApp, TOTAL } from '../context/AppContext';
import { screenMeta } from '../screens/meta';
import { pad2 } from '../utils/helpers';
import { clearAll } from '../utils/storage';
import { sfx } from '../utils/audio';

export default function MenuDrawer() {
  const { menuOpen, setMenuOpen, index, goTo, maxUnlocked, visited, secretUnlocked, setSecretOpen } = useApp();

  const reset = () => {
    if (window.confirm('Reset all saved progress, photos and hidden stars on this device?')) {
      clearAll();
      window.location.reload();
    }
  };

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)}>
          <motion.aside
            className="drawer glass"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Navigation menu"
          >
            <div className="drawer-head">
              <div>
                <div className="eyebrow">Navigate</div>
                <h3>A Little Universe</h3>
                <p className="hint">{visited.length}/{TOTAL} worlds explored</p>
              </div>
              <button className="icon-btn" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={20} /></button>
            </div>

            <div className="drawer-list">
              {screenMeta.map((s, i) => {
                const locked = i > maxUnlocked;
                const done = visited.includes(i) && i !== index;
                return (
                  <button
                    key={s.id}
                    className={`drawer-item ${i === index ? 'current' : ''} ${locked ? 'locked' : ''}`}
                    disabled={locked}
                    onClick={() => { sfx.click(); goTo(i); }}
                  >
                    <span className="drawer-num">{pad2(i + 1)}</span>
                    <span className="drawer-name">{s.title}</span>
                    <span className="drawer-state">{locked ? <Lock size={14} /> : done ? <Check size={15} /> : i === index ? '●' : ''}</span>
                  </button>
                );
              })}
            </div>

            <div className="drawer-foot">
              <button className="btn btn--small" onClick={() => { goTo(0, { force: true }); }}><Home size={16} /> Home</button>
              <button
                className="btn btn--small btn--ghost"
                disabled={!secretUnlocked}
                onClick={() => { setMenuOpen(false); setSecretOpen(true); }}
                title={secretUnlocked ? 'Open the secret message' : `Finish all ${TOTAL} screens to unlock`}
              >
                {secretUnlocked ? <Gift size={16} /> : <Lock size={16} />} Secret message
              </button>
              <button className="btn btn--small btn--ghost" onClick={reset}><RotateCcw size={15} /> Reset</button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
