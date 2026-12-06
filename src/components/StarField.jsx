import { useEffect, useRef } from 'react';
import { rand } from '../utils/helpers';

/**
 * Interactive 3D-depth Galaxy Canvas:
 * - Multi-layer depth stars with gentle 3D perspective drift & mouse parallax
 * - Interactive stardust repulsion/sparkle near cursor
 * - Click anywhere to spawn an expanding cosmic ripple + golden stardust burst
 * - Shooting comets with glowing tails
 */
export default function StarField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, stars = [], shoots = [], bursts = [], ripples = [], raf, last = 0;
    let mx = -999, my = -999, px = 0, py = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const night = ['#ffffff', '#ffd6f0', '#e0d0ff', '#ffb3d9', '#ffe9a8'];
    const day = ['#ff79be', '#a78bfa', '#f472b6', '#8b5cf6', '#ffffff'];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(260, Math.floor((w * h) / 5800));
      stars = Array.from({ length: count }, () => {
        const z = rand(0.25, 1.4);
        return {
          x: rand(0, w),
          y: rand(0, h),
          z,
          r: rand(0.4, 1.9) * z,
          p: rand(0, 6.28),
          s: rand(0.01, 0.035),
          ci: Math.floor(rand(0, 5)),
          vx: 0,
          vy: -rand(0.01, 0.06) * z,
        };
      });
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = -999;
      my = -999;
    };
    const onClick = (e) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14 + rand(-0.2, 0.2);
        const sp = rand(1.2, 3.6);
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          r: rand(1.2, 2.8),
          c: night[Math.floor(rand(0, 5))],
        });
      }
      if (bursts.length > 90) bursts.splice(0, bursts.length - 90);
    };

    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden || t - last < 22) return;
      last = t;

      const isDay = document.documentElement.dataset.theme === 'day';
      const pal = isDay ? day : night;

      // smooth global parallax target
      const tx = mx > 0 ? (mx / w - 0.5) * 26 : 0;
      const ty = my > 0 ? (my / h - 0.5) * 20 : 0;
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;

      ctx.clearRect(0, 0, w, h);

      // Stars with 3D parallax + subtle cursor magic
      for (const s of stars) {
        s.p += s.s;
        s.y += s.vy;
        if (s.y < -6) { s.y = h + 6; s.x = rand(0, w); }

        const sx = s.x - px * s.z;
        const sy = s.y - py * s.z;

        // gentle glow boost near cursor
        let boost = 0;
        if (mx > 0) {
          const dx = sx - mx;
          const dy = sy - my;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            boost = (1 - dist / 130) * 0.85;
            if (dist < 90 && dist > 1) {
              ctx.globalAlpha = boost * 0.25;
              ctx.strokeStyle = pal[s.ci];
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(mx, my);
              ctx.stroke();
            }
          }
        }

        const a = Math.min(1, (0.3 + 0.7 * Math.abs(Math.sin(s.p)) + boost) * (isDay ? 0.62 : 1));
        ctx.globalAlpha = a;
        ctx.fillStyle = pal[s.ci];
        ctx.beginPath();
        ctx.arc(sx, sy, s.r + boost * 1.1, 0, 6.283);
        ctx.fill();

        if (s.r > 1.45 || boost > 0.35) {
          const arm = (s.r + boost) * 3.4;
          ctx.globalAlpha = a * 0.55;
          ctx.fillRect(sx - arm, sy - 0.45, arm * 2, 0.9);
          ctx.fillRect(sx - 0.45, sy - arm, 0.9, arm * 2);
        }
      }

      // Shooting comets
      if (!isDay && Math.random() < 0.011 && shoots.length < 3) {
        shoots.push({
          x: rand(w * 0.15, w),
          y: rand(0, h * 0.45),
          vx: -rand(7, 12),
          vy: rand(3.2, 5.8),
          life: 1,
        });
      }
      shoots = shoots.filter((s) => s.life > 0);
      for (const s of shoots) {
        s.x += s.vx; s.y += s.vy; s.life -= 0.018;
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
        g.addColorStop(0, `rgba(255,255,255,${s.life})`);
        g.addColorStop(0.4, `rgba(255,179,217,${s.life * 0.7})`);
        g.addColorStop(1, 'rgba(139,92,246,0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
        ctx.stroke();
      }

      // Cosmic click ripples
      ripples = ripples.filter((r) => r.life > 0);
      for (const r of ripples) {
        r.r += 3.2;
        r.life -= 0.032;
        ctx.globalAlpha = Math.max(0, r.life * 0.45);
        ctx.strokeStyle = isDay ? '#ec4899' : '#ffb3d9';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Click stardust bursts
      bursts = bursts.filter((b) => b.life > 0);
      for (const b of bursts) {
        b.x += b.vx; b.y += b.vy; b.vx *= 0.96; b.vy = b.vy * 0.96 + 0.04; b.life -= 0.028;
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onClick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onClick);
    };
  }, []);

  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
