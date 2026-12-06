import { useEffect, useRef } from 'react';

/** Soft glowing dot + ring cursor with a sparkly star trail. Desktop (fine pointer) only. */
export default function CustomCursor() {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return undefined;
    document.documentElement.classList.add('has-cursor');

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, parts = [], raf = null, mx = -100, my = -100, rx = -100, ry = -100, lastSpawn = 0;
    const colors = ['#ffffff', '#ffb3d9', '#c4a7ff', '#ff8fc7', '#ffe9a8'];

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const star = (x, y, s) => {
      ctx.beginPath();
      ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.25, y - s * 0.25); ctx.lineTo(x + s, y);
      ctx.lineTo(x + s * 0.25, y + s * 0.25); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.25, y + s * 0.25);
      ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.25, y - s * 0.25); ctx.closePath(); ctx.fill();
    };

    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.life -= 0.022; p.x += p.vx; p.y += p.vy; p.vy += 0.015; p.rot += 0.04;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.c;
        star(p.x, p.y, p.s * p.life + 0.5);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    const move = (e) => {
      mx = e.clientX; my = e.clientY;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
      const now = performance.now();
      if (now - lastSpawn > 28) {
        lastSpawn = now;
        parts.push({
          x: mx + (Math.random() - 0.5) * 6, y: my + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.9, vy: Math.random() * 0.6 - 0.1,
          life: 1, s: 2 + Math.random() * 4, rot: 0, c: colors[Math.floor(Math.random() * colors.length)],
        });
        if (parts.length > 60) parts.shift();
      }
      const hot = e.target.closest?.('button, a, input, [role="button"], .clickable, label, summary');
      ringRef.current?.classList.toggle('hot', !!hot);
    };
    const down = () => ringRef.current?.classList.add('down');
    const up = () => ringRef.current?.classList.remove('down');

    resize();
    raf = requestAnimationFrame(loop);
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="cursor-canvas" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
