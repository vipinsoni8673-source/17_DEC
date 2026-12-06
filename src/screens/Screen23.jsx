import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, LockOpen, Mic, Pause, Play, RotateCcw } from 'lucide-react';
import LetterAnimation from '../components/LetterAnimation';
import { useApp } from '../context/AppContext';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { heartsBurst } from '../utils/confetti';
import './Screen23.css';

const fmt = (sec) => {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

export default function Screen23() {
  const { finalLetter, senderName } = siteConfig;
  const { unlockSecret, setSecretOpen, restart, setBgHold, showToast } = useApp();
  const [done, setDone] = useState(false);
  const [playingVoice, setPlayingVoice] = useState(false);
  const [progress, setProgress] = useState(0);
  const [times, setTimes] = useState({ cur: 0, dur: 0 });
  const voiceRef = useRef(null);

  useEffect(() => () => {
    voiceRef.current?.pause();
    setBgHold(false);
  }, [setBgHold]);

  const onFinish = () => {
    if (done) return;
    setDone(true);
    unlockSecret();
    sfx.win();
    heartsBurst({ x: 0.5, y: 0.65 });
  };

  const toggleVoice = () => {
    const src = finalLetter.voiceNote?.src;
    if (!src) {
      sfx.reveal();
      showToast('🎙️ Add your voice note in /public/music/ and set voiceNote.src in siteConfig.js!');
      return;
    }
    const el = voiceRef.current;
    if (!el) return;
    if (playingVoice) {
      el.pause();
      setPlayingVoice(false);
      setBgHold(false);
    } else {
      setBgHold(true);
      el.play().then(() => setPlayingVoice(true)).catch(() => {
        setBgHold(false);
        showToast('Could not play voice note file in this browser.');
      });
    }
  };

  const seekVoice = (e) => {
    const el = voiceRef.current;
    if (!el || !el.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.currentTime = ratio * el.duration;
    setProgress(ratio * 100);
  };

  return (
    <div className="screen-inner s23">
      <div className="screen-head">
        <div className="eyebrow">Final Page · One Last Thing</div>
        <h2 className="screen-title"><span className="gradient-text">{finalLetter.title}</span></h2>
      </div>

      <div className="s23-card glass">
        <LetterAnimation paragraphs={finalLetter.paragraphs} speed={24} onDone={onFinish} className="s23-body" />

        {finalLetter.voiceNote && (
          <div className={`s23-voice ${playingVoice ? 'playing' : ''}`}>
            {finalLetter.voiceNote.src && (
              <audio
                ref={voiceRef}
                src={finalLetter.voiceNote.src}
                preload="metadata"
                onTimeUpdate={(e) => {
                  const el = e.currentTarget;
                  if (el.duration) {
                    setProgress((el.currentTime / el.duration) * 100);
                    setTimes({ cur: el.currentTime, dur: el.duration });
                  }
                }}
                onLoadedMetadata={(e) => {
                  if (e.currentTarget.duration) {
                    setTimes((t) => ({ ...t, dur: e.currentTarget.duration }));
                  }
                }}
                onEnded={() => {
                  setPlayingVoice(false);
                  setBgHold(false);
                  setProgress(100);
                }}
              />
            )}
            <button className="s23-vbtn" onClick={toggleVoice} aria-label={playingVoice ? 'Pause voice note' : 'Play voice note'}>
              {playingVoice ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
            </button>
            <div className="s23-vmeta">
              <div className="s23-vtop">
                <strong><Mic size={14} /> {finalLetter.voiceNote.label}</strong>
                <span className="s23-vtime">{fmt(times.cur)} / {fmt(times.dur)}</span>
              </div>
              <div className="s23-wave" onClick={seekVoice} role="slider" aria-label="Seek voice note" aria-valuenow={Math.round(progress)}>
                {Array.from({ length: 24 }).map((_, i) => {
                  const active = (i / 24) * 100 <= progress;
                  return (
                    <span
                      key={i}
                      className={active ? 'played' : ''}
                      style={{ '--h': `${28 + ((i * 37) % 68)}%`, animationDelay: `${i * 0.07}s` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <motion.div
          className="s23-end"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: done ? 1 : 0, y: done ? 0 : 16 }}
          transition={{ duration: 0.9 }}
        >
          <div className="s23-heart" aria-hidden="true">
            <Heart size={42} fill="currentColor" />
          </div>
          <p className="s23-closing">{finalLetter.closing}</p>
          <p className="s23-sender">— {senderName}</p>
          <div className="s23-actions">
            <button className="btn" onClick={() => { sfx.reveal(); setSecretOpen(true); }}>
              <LockOpen size={17} /> Open Secret Message
            </button>
            <button className="btn btn--ghost" onClick={() => { sfx.click(); restart(); }}>
              <RotateCcw size={16} /> Replay Universe
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
