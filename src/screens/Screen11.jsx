import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burstAt } from '../utils/confetti';
import './Screen11.css';

function ScratchCard({ label, hidden, resetKey }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#ff9ed2');
    g.addColorStop(0.5, '#c4a7ff');
    g.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % w, (i * 31) % h, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 18px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ Scratch me ✦', w / 2, h / 2 - 4);
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fillText(label, w / 2, h / 2 + 20);
  };

  useEffect(() => {
    setRevealed(false);
    paintFoil();
  }, [resetKey, label]);

  const checkProgress = (clientX, clientY) => {
    const c = canvasRef.current;
    if (!c || revealed) return;
    const ctx = c.getContext('2d');
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    const step = 16;
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] === 0) clear++;
    }
    const pct = clear / (data.length / (4 * step));
    if (pct > 0.42) {
      setRevealed(true);
      sfx.reveal();
      burstAt(clientX, clientY, { particleCount: 35, spread: 55 });
    }
  };

  const scratch = (e) => {
    const c = canvasRef.current;
    if (!c || revealed) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <motion.div className={`s11-card glass ${revealed ? 'done' : ''}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
      <div className="s11-secret">
        <span className="eyebrow">{label}</span>
        <p>{hidden}</p>
      </div>
      {!revealed && (
        <canvas
          ref={canvasRef}
          width={300}
          height={180}
          className="s11-canvas"
          data-noswipe
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drawing.current = true;
            scratch(e);
          }}
          onPointerMove={(e) => {
            if (drawing.current) scratch(e);
          }}
          onPointerUp={(e) => {
            drawing.current = false;
            checkProgress(e.clientX, e.clientY);
          }}
        />
      )}
      {!revealed && (
        <button
          className="s11-peek"
          onClick={(e) => {
            setRevealed(true);
            sfx.reveal();
            burstAt(e.clientX, e.clientY, { particleCount: 30 });
          }}
        >
          <Sparkles size={13} /> Tap to reveal
        </button>
      )}
    </motion.div>
  );
}

export default function Screen11() {
  const { scratchCards } = siteConfig;
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="screen-inner s11">
      <div className="screen-head">
        <div className="eyebrow">Screen 11</div>
        <h2 className="screen-title">Scratch to <span className="gradient-text">Reveal</span></h2>
        <p className="screen-sub">Rub the shimmering foil with your finger or mouse to uncover hidden notes.</p>
      </div>

      <div className="s11-grid">
        {scratchCards.map((c, i) => (
          <ScratchCard key={i} label={c.label} hidden={c.hidden} resetKey={resetKey} />
        ))}
      </div>

      <button className="btn btn--small btn--ghost" onClick={() => { sfx.click(); setResetKey((k) => k + 1); }}>
        <RotateCcw size={15} /> Fresh foil
      </button>
    </div>
  );
}
