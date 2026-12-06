import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import { rand } from '../utils/helpers';

export default function FloatingHearts({ count = 14 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: rand(2, 98),
        size: rand(10, 26),
        dur: rand(11, 24),
        delay: -rand(0, 24),
        dx: rand(-60, 60),
        rot: rand(-50, 50),
        filled: Math.random() > 0.4,
      })),
    [count],
  );
  return (
    <div className="hearts-layer" aria-hidden="true">
      {items.map((h) => (
        <span
          key={h.id}
          className="fheart"
          style={{ left: `${h.left}%`, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s`, '--dx': `${h.dx}px`, '--rot': `${h.rot}deg` }}
        >
          <Heart size={h.size} fill={h.filled ? 'currentColor' : 'none'} strokeWidth={1.6} />
        </span>
      ))}
    </div>
  );
}
