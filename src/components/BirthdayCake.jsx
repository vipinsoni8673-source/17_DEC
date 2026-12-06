import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Mic, MicOff, Wind } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { sfx } from '../utils/audio';
import { burst, heartsBurst } from '../utils/confetti';
import './BirthdayCake.css';

export default function BirthdayCake() {
  const { candles, prompt, afterBlow, placeholderWish } = siteConfig.cake;
  const { showToast } = useApp();
  const [lit, setLit] = useState(true);
  const [wish, setWish] = useState('');
  const [micOn, setMicOn] = useState(false);
  const [breath, setBreath] = useState(0); // 0..1 live blow intensity

  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const rafRef = useRef(null);

  const stopMic = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    setMicOn(false);
    setBreath(0);
  };

  useEffect(() => () => stopMic(), []);

  const blow = () => {
    if (!lit) return;
    stopMic();
    sfx.blow();
    setLit(false);
    setTimeout(() => {
      sfx.win();
      burst({ x: 0.5, y: 0.45 }, { particleCount: 110, spread: 85 });
      heartsBurst({ x: 0.5, y: 0.5 });
    }, 450);
  };

  const toggleMic = async () => {
    if (micOn) { stopMic(); return; }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('Microphone not available in this browser — tap the button to blow out!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);

      streamRef.current = stream;
      ctxRef.current = ac;
      setMicOn(true);
      showToast('🎙️ Blow gently toward your mic to blow out the candles!');

      const data = new Uint8Array(analyser.frequencyBinCount);
      let sustained = 0;

      const listen = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const norm = Math.min(1, Math.max(0, (avg - 18) / 55));
        setBreath(norm);
        if (norm > 0.55) {
          sustained += 1;
          if (sustained >= 14) {
            blow();
            return;
          }
        } else {
          sustained = Math.max(0, sustained - 1);
        }
        rafRef.current = requestAnimationFrame(listen);
      };
      rafRef.current = requestAnimationFrame(listen);
    } catch {
      showToast('Mic permission declined — you can still tap the Blow button below! 💨');
    }
  };

  const relight = () => {
    sfx.sparkle();
    setLit(true);
  };

  return (
    <div className="screen-inner s21">
      <div className="screen-head">
        <div className="eyebrow">Screen 21</div>
        <h2 className="screen-title">Make a <span className="gradient-text">Wish</span></h2>
        <p className="screen-sub">{lit ? prompt : afterBlow}</p>
      </div>

      <div className="s21-stage">
        <div className={`s21-cake ${lit ? 'lit' : 'out'}`}>
          <div className="s21-candles">
            {Array.from({ length: candles }).map((_, i) => (
              <div key={i} className="s21-candle">
                <AnimatePresence>
                  {lit ? (
                    <motion.span
                      key="flame"
                      className="s21-flame"
                      style={{
                        animationDelay: `${i * 0.14}s`,
                        transform: breath > 0.05 ? `skewX(${(breath * 28).toFixed(1)}deg) scaleY(${(1 - breath * 0.45).toFixed(2)})` : undefined,
                      }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, y: -12, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    />
                  ) : (
                    <motion.span
                      key="smoke"
                      className="s21-smoke"
                      initial={{ opacity: 0.8, y: 0, scale: 0.6 }}
                      animate={{ opacity: 0, y: -38, scale: 1.8 }}
                      transition={{ duration: 1.4, delay: i * 0.05 }}
                    />
                  )}
                </AnimatePresence>
                <span className="s21-wick" />
                <span className="s21-wax" />
              </div>
            ))}
          </div>

          <div className="s21-tier t1">
            <span className="s21-drip" />
          </div>
          <div className="s21-tier t2">
            <span className="s21-drip" />
            <span className="s21-cake-name">Happy Birthday {siteConfig.name}</span>
          </div>
          <div className="s21-plate" />
        </div>
      </div>

      {micOn && lit && (
        <div className="s21-meter-wrap" aria-live="polite">
          <span className="hint">💨 Listening… blow into your mic!</span>
          <div className="s21-meter"><div style={{ width: `${Math.round(breath * 100)}%` }} /></div>
        </div>
      )}

      <div className="s21-controls">
        <input
          type="text"
          className="s21-input glass"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          placeholder={placeholderWish}
          aria-label="Your private birthday wish"
        />
        {lit ? (
          <div className="s21-btn-row">
            <button className="btn" onClick={blow}>
              <Wind size={18} /> Blow out candles
            </button>
            <button className={`btn btn--ghost ${micOn ? 's21-mic-on' : ''}`} onClick={toggleMic}>
              {micOn ? <MicOff size={17} /> : <Mic size={17} />} {micOn ? 'Stop mic' : 'Use mic 💨'}
            </button>
          </div>
        ) : (
          <button className="btn btn--ghost" onClick={relight}>
            <Flame size={18} /> Relight candles
          </button>
        )}
      </div>
    </div>
  );
}
