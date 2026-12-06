import { Star } from 'lucide-react';
import { useApp } from '../context/AppContext';

/** A tiny, nearly-invisible star. Finding all 5 across the site triggers a surprise. */
export default function HiddenStar({ id, style }) {
  const { findHidden, hiddenFound } = useApp();
  return (
    <button
      className={`hidden-star ${hiddenFound.includes(id) ? 'found' : ''}`}
      style={style}
      aria-label="A hidden star"
      onClick={(e) => { e.stopPropagation(); findHidden(id); }}
    >
      <Star size={18} fill="currentColor" />
    </button>
  );
}
