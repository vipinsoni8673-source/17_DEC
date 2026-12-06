import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/helpers';
import './AuroraBackdrop.css';

/** Soft pastel aurora borealis ribbons with subtle mouse/tilt parallax depth. */
export default function AuroraBackdrop() {
  const wrapRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf;

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 28;
      ty = (e.clientY / window.innerHeight - 0.5) * 20;
    };
    const onOrient = (e) => {
      if (e.gamma == null || e.beta == null) return;
      tx = Math.max(-24, Math.min(24, (e.gamma / 45) * 24));
      ty = Math.max(-18, Math.min(18, ((e.beta - 45) / 45) * 18));
    };

    const loop = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('deviceorientation', onOrient);
    };
  }, []);

  return (
    <div className="aurora" aria-hidden="true">
      <div ref={wrapRef} className="aurora-parallax">
        <span className="aurora-ribbon r1" />
        <span className="aurora-ribbon r2" />
        <span className="aurora-ribbon r3" />
      </div>
    </div>
  );
}
