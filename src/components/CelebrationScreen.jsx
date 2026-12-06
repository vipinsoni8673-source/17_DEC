import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, PartyPopper, Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import { sideCannons, burst, heartsBurst, rain } from '../utils/confetti';
import { sfx } from '../utils/audio';
import './CelebrationScreen.css';

function downloadKeepsake() {
  const w = 1080, h = 1350;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');

  // Galaxy backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0b0b2b');
  bg.addColorStop(0.5, '#1e114a');
  bg.addColorStop(1, '#3b1c6e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft nebula glows
  const g1 = ctx.createRadialGradient(260, 320, 10, 260, 320, 420);
  g1.addColorStop(0, 'rgba(255, 110, 199, 0.35)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(840, 960, 10, 840, 960, 460);
  g2.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
  g2.addColorStop(1, 'transparent');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars
  for (let i = 0; i < 160; i++) {
    const x = (i * 173 + 41) % w;
    const y = (i * 257 + 83) % h;
    const r = (i % 4 === 0) ? 2.4 : 1.2;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,214,240,0.85)' : 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold/pink border frame
  ctx.strokeStyle = 'rgba(255, 179, 217, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, w - 112, h - 112);

  // Crescent moon
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(w / 2, 230, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#180f3e';
  ctx.beginPath();
  ctx.arc(w / 2 + 22, 218, 48, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb3d9';
  ctx.font = '700 28px "DM Sans", sans-serif';
  ctx.fillText('17 DECEMBER · BIRTHDAY KEEPSAKE', w / 2, 370);

  const tg = ctx.createLinearGradient(220, 440, 860, 620);
  tg.addColorStop(0, '#ffb3d9');
  tg.addColorStop(0.5, '#ffffff');
  tg.addColorStop(1, '#c4a7ff');
  ctx.fillStyle = tg;
  ctx.font = 'italic 700 104px "Playfair Display", Georgia, serif';
  ctx.fillText('Happy Birthday', w / 2, 520);
  ctx.font = 'italic 800 132px "Playfair Display", Georgia, serif';
  ctx.fillText(`${siteConfig.name} ✨`, w / 2, 660);

  ctx.fillStyle = 'rgba(253, 242, 255, 0.85)';
  ctx.font = '400 34px "DM Sans", sans-serif';
  ctx.fillText('A Little Universe Made Just For You', w / 2, 770);

  ctx.fillStyle = '#ff8fc7';
  ctx.font = 'italic 500 38px "Playfair Display", Georgia, serif';
  ctx.fillText('“May every star in your sky shine bright.”', w / 2, 930);

  ctx.fillStyle = 'rgba(253, 242, 255, 0.7)';
  ctx.font = '500 30px "DM Sans", sans-serif';
  ctx.fillText(`— ${siteConfig.senderName} 💖`, w / 2, 1140);

  const link = document.createElement('a');
  link.download = `happy-birthday-${siteConfig.name.toLowerCase()}.png`;
  link.href = c.toDataURL('image/png');
  link.click();
}

export default function CelebrationScreen() {
  const { celebration } = siteConfig;
  const { showToast } = useApp();
  const canvasRef = useRef(null);
  const explodeRef = useRef(null);

  useEffect(() => {
    sideCannons(2200);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let raf;
    let sparks = [];
    let toggle = 0;
    const colors = ['#ff8fc7', '#ffd6f0', '#c4a7ff', '#ffe27a', '#93c5fd', '#ffffff'];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const explode = (x, y, shape) => {
      const col = colors[Math.floor(Math.random() * colors.length)];
      const kind = shape || (toggle++ % 2 === 0 ? 'heart' : 'burst');

      if (kind === 'heart') {
        const count = 48;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          sparks.push({ x, y, vx: hx * 0.24, vy: hy * 0.24, life: 1.15, col: '#ff79be', r: 2.2 });
        }
      } else {
        for (let i = 0; i < 44; i++) {
          const a = (Math.PI * 2 * i) / 44 + Math.random() * 0.12;
          const v = 1.8 + Math.random() * 4;
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col, r: 1.6 + Math.random() * 2 });
        }
      }
    };
    explodeRef.current = explode;

    resize();
    window.addEventListener('resize', resize);
    const auto = setInterval(() => {
      explode(canvas.width * (0.15 + Math.random() * 0.7), canvas.height * (0.14 + Math.random() * 0.45));
    }, 950);

    const loop = () => {
      raf = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 0.04;
        s.life -= 0.017;
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      clearInterval(auto);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const tapSky = (e) => {
    if (e.target.closest('button')) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !explodeRef.current) return;
    sfx.boom();
    explodeRef.current(e.clientX - rect.left, e.clientY - rect.top, 'heart');
  };

  const fireworks = () => {
    sfx.boom();
    sfx.win();
    sideCannons(2000);
    burst({ x: 0.5, y: 0.45 }, { particleCount: 120, spread: 100 });
  };

  const loveShower = () => {
    sfx.sparkle();
    heartsBurst({ x: 0.35, y: 0.5 });
    heartsBurst({ x: 0.65, y: 0.5 });
    rain(2200);
  };

  const saveCard = () => {
    sfx.sparkle();
    downloadKeepsake();
    showToast('📸 Birthday keepsake postcard saved!');
  };

  return (
    <div className="screen-inner s22" onClick={tapSky}>
      <canvas ref={canvasRef} className="s22-fw" aria-hidden="true" />
      <motion.div className="s22-hero" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
        <div className="eyebrow">{celebration.kicker}</div>
        <h1 className="s22-title gradient-text">{celebration.title}</h1>
        <p className="s22-sub">{celebration.subtitle}</p>
        <p className="hint">✨ Tap anywhere on the sky to launch heart-shaped fireworks</p>
        <div className="s22-actions">
          <button className="btn" onClick={fireworks}><PartyPopper size={18} /> Launch Fireworks</button>
          <button className="btn btn--ghost" onClick={loveShower}><Sparkles size={18} /> Shower of Hearts</button>
          <button className="btn btn--ghost" onClick={saveCard}><Download size={17} /> Save Keepsake</button>
        </div>
      </motion.div>
    </div>
  );
}
