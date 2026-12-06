import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Eye, Heart, Sparkles } from 'lucide-react';
import PopupModal from './PopupModal';
import { useApp } from '../context/AppContext';
import { siteConfig } from '../config/siteConfig';
import { sfx, unlockAudio } from '../utils/audio';

/** The cinematic opening: galaxy → "Open your surprise" → popups → warp into the main world. */
export default function WelcomeScreen() {
  const { setPhase, setMusicOn } = useApp();
  const o = siteConfig.opening;
  const [stage, setStage] = useState('intro'); // intro | warning | curious | personal | warp

  const open = () => { unlockAudio(); sfx.sparkle(); setStage('warning'); };
  const ready = () => { sfx.reveal(); setStage('personal'); };
  const curious = () => { sfx.click(); setStage('curious'); };
  const enter = (withMusic) => {
    sfx.whoosh();
    setStage('warp');
    if (withMusic) setMusicOn(true);
    setTimeout(() => setPhase('main'), 1500);
  };

  return (
    <motion.div className="welcome" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <div className="nebula n1" /><div className="nebula n2" /><div className="nebula n3" />
      <div className="welcome-moon" />

      <motion.div
        className="welcome-center"
        animate={stage === 'warp' ? { scale: 3, opacity: 0, filter: 'blur(14px)' } : { scale: 1, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.2, ease: 'easeIn' }}
      >
        <motion.div className="welcome-spark" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}>
          <Sparkles size={34} />
        </motion.div>
        <motion.h1
          className="welcome-title gradient-text"
          initial={{ opacity: 0, y: 40, filter: 'blur(14px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.4, delay: 0.3 }}
        >
          {o.greeting}
        </motion.h1>
        <motion.p className="welcome-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1.2 }}>
          {o.subtitle}
        </motion.p>
        <motion.button
          className="btn welcome-btn"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.4, duration: 0.8 }}
          onClick={open}
        >
          <Heart size={18} fill="currentColor" /> {o.openButton}
        </motion.button>
      </motion.div>

      <PopupModal
        open={stage === 'warning'}
        icon={<AlertTriangle size={34} />}
        title={o.warningTitle}
        text={o.warningText}
        actions={[
          { label: o.readyButton, onClick: ready },
          { label: o.curiousButton, onClick: curious, variant: 'ghost' },
        ]}
      />
      <PopupModal
        open={stage === 'curious'}
        icon={<Eye size={34} />}
        title={o.curiousTitle}
        text={o.curiousText}
        actions={[{ label: o.curiousButtonNext, onClick: ready }]}
      />
      <PopupModal
        open={stage === 'personal'}
        icon={<Heart size={34} fill="currentColor" />}
        title={o.personalTitle}
        text={o.personalText}
        actions={[
          { label: o.enterWithMusic, onClick: () => enter(true) },
          { label: o.enterSilently, onClick: () => enter(false), variant: 'ghost' },
        ]}
      />

      <AnimatePresence>
        {stage === 'warp' && (
          <motion.div
            className="warp"
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 1, 1], scale: [0.2, 6, 14] }}
            transition={{ duration: 1.5, ease: 'easeIn' }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
