import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { load, save } from '../utils/storage';
import { sfx } from '../utils/audio';
import { burst } from '../utils/confetti';
import './InteractiveGame.css';

export default function InteractiveGame() {
  const { seconds, titles } = siteConfig.game;
  const canvasRef = useRef(null);
  const [phase, setPhase] = useState('idle'); // idle | playing | over
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [best, setBest] = useState(() => load('bestScore', 0));
  const stateRef = useRef({ bx: 0.5, items: [], score: 0, keys: { l: false, r: false } });

  useEffect(() => {
    document.body.dataset.noNav = phase === 'playing' ? '1' : '';
    return () => { document.body.dataset.noNav = ''; };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const st = stateRef.current;
    st.items = [];
    st.score = 0;
    st.bx = 0.5;
    setScore(0);
    setTimeLeft(seconds);

    let raf;
    let last = performance.now();
    let spawnAcc = 0;
    const startAt = last;

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') st.keys.l = true;
      if (e.key === 'ArrowRight' || e.key === 'd') st.keys.r = true;
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') st.keys.l = false;
      if (e.key === 'ArrowRight' || e.key === 'd') st.keys.r = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - startAt) / 1000;
      const rem = Math.max(0, Math.ceil(seconds - elapsed));
      setTimeLeft(rem);
      if (elapsed >= seconds) {
        setPhase('over');
        setBest((b) => {
          const nb = Math.max(b, st.score);
          save('bestScore', nb);
          return nb;
        });
        sfx.win();
        burst({ x: 0.5, y: 0.5 });
        return;
      }

      if (st.keys.l) st.bx = Math.max(0.08, st.bx - dt * 0.85);
      if (st.keys.r) st.bx = Math.min(0.92, st.bx + dt * 0.85);

      spawnAcc += dt;
      if (spawnAcc > 0.42) {
        spawnAcc = 0;
        const r = Math.random();
        const kind = r < 0.14 ? 'gold' : r < 0.28 ? 'cloud' : 'pink';
        st.items.push({
          x: 0.08 + Math.random() * 0.84,
          y: -0.06,
          vy: 0.34 + Math.random() * 0.24,
          kind,
        });
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // basket
      const bx = st.bx * w;
      const by = h - 34;
      const bw = 82;
      const g = ctx.createLinearGradient(bx - bw / 2, by, bx + bw / 2, by);
      g.addColorStop(0, '#ff8fc7');
      g.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - 12, bw, 24, 12);
      ctx.fill();
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧺', bx, by - 2);

      // items
      const keep = [];
      for (const it of st.items) {
        it.y += it.vy * dt;
        const ix = it.x * w;
        const iy = it.y * h;
        ctx.font = it.kind === 'gold' ? '30px sans-serif' : '26px sans-serif';
        ctx.fillText(it.kind === 'gold' ? '💛' : it.kind === 'cloud' ? '⛈️' : '💖', ix, iy);

        const caught = Math.abs(ix - bx) < bw * 0.62 && Math.abs(iy - by) < 26;
        if (caught) {
          if (it.kind === 'gold') { st.score += 5; sfx.gold(); }
          else if (it.kind === 'cloud') { st.score = Math.max(0, st.score - 3); sfx.oops(); }
          else { st.score += 1; sfx.catch(); }
          setScore(st.score);
        } else if (it.y < 1.08) {
          keep.push(it);
        }
      }
      st.items = keep;
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase, seconds]);

  const movePointer = (e) => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    stateRef.current.bx = Math.min(0.92, Math.max(0.08, (e.clientX - rect.left) / rect.width));
  };

  const title = [...titles].reverse().find((t) => score >= t.min)?.text || titles[0].text;

  return (
    <div className="screen-inner s14">
      <div className="screen-head">
        <div className="eyebrow">Screen 14</div>
        <h2 className="screen-title">Catch the <span className="gradient-text">Hearts</span></h2>
        <p className="screen-sub">Move your finger, mouse, or arrow keys. 💖 +1 · 💛 +5 · ⛈️ -3</p>
      </div>

      <div className="s14-hud">
        <span className="pill">Score: <strong>{score}</strong></span>
        <span className="pill">Time: <strong>{timeLeft}s</strong></span>
        <span className="pill">Best: <strong>{best}</strong></span>
      </div>

      <div className="s14-arena glass" data-noswipe>
        <canvas
          ref={canvasRef}
          width={560}
          height={360}
          className="s14-canvas"
          onPointerMove={movePointer}
          onPointerDown={movePointer}
        />

        {phase !== 'playing' && (
          <div className="s14-overlay">
            {phase === 'idle' ? (
              <>
                <div className="s14-big">💖</div>
                <h3>Ready to catch some love?</h3>
                <button className="btn" onClick={() => { sfx.click(); setPhase('playing'); }}>
                  <Play size={18} /> Start {seconds}s game
                </button>
              </>
            ) : (
              <>
                <div className="s14-big">{score}</div>
                <h3>{title}</h3>
                <button className="btn" onClick={() => { sfx.click(); setPhase('playing'); }}>
                  <RotateCcw size={17} /> Play again
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
