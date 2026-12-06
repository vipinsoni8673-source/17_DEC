import { useRef } from 'react';
import { Home, Menu, Moon, Music, Sun, Volume2, VolumeX, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import ProgressBar from './ProgressBar';
import { useApp, TOTAL } from '../context/AppContext';
import { screenMeta } from '../screens/meta';
import { pad2 } from '../utils/helpers';
import { sfx } from '../utils/audio';
import { heartsBurst, rain } from '../utils/confetti';

export function TopBar() {
  const { index, theme, setTheme, musicOn, setMusicOn, sfxOn, setSfxOn, setMenuOpen, goTo, showToast } = useApp();
  const taps = useRef({ n: 0, t: 0 });

  const brandTap = () => {
    const now = Date.now();
    taps.current.n = now - taps.current.t < 1500 ? taps.current.n + 1 : 1;
    taps.current.t = now;
    if (taps.current.n >= 5) {
      taps.current.n = 0;
      sfx.win();
      rain(2500);
      heartsBurst({ x: 0.5, y: 0.3 });
      showToast('💌 Secret tap found: you are loved, Riya!');
    }
  };

  return (
    <header className="topbar">
      <ProgressBar />
      <div className="topbar-left">
        <button className="icon-btn" aria-label="Back to home" title="Home" onClick={() => { sfx.click(); goTo(0, { force: true }); }}>
          <Home size={19} />
        </button>
        <button className="brand" onClick={brandTap} aria-label="Riya">
          <span className="brand-star">✦</span>
          <span className="brand-text">Riya&rsquo;s Universe</span>
        </button>
      </div>

      <div className="counter" aria-live="polite">
        <strong>{pad2(index + 1)}</strong>
        <span>/{TOTAL}</span>
      </div>

      <div className="topbar-right">
        <button className={`icon-btn ${musicOn ? 'on' : ''}`} aria-label="Toggle background music" title="Background music" onClick={() => { sfx.click(); setMusicOn(!musicOn); }}>
          <Music size={19} />
          {musicOn && <span className="eq"><i /><i /><i /></span>}
        </button>
        <button className="icon-btn hide-xs" aria-label="Toggle sound effects" title="Sound effects" onClick={() => setSfxOn(!sfxOn)}>
          {sfxOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <button className="icon-btn" aria-label="Toggle day and night theme" title="Day / night" onClick={() => { sfx.click(); setTheme(theme === 'night' ? 'day' : 'night'); }}>
          {theme === 'night' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button className="icon-btn" aria-label="Open menu" title="Menu" onClick={() => { sfx.click(); setMenuOpen(true); }}>
          <Menu size={20} />
        </button>
      </div>
    </header>
  );
}

export function BottomBar() {
  const { index, next, prev, goTo, visited, maxUnlocked } = useApp();
  const last = index === TOTAL - 1;
  return (
    <footer className="bottombar">
      <button className="nav-btn" onClick={() => { sfx.nav(); prev(); }} disabled={index === 0} aria-label="Previous screen">
        <ChevronLeft size={20} /> <span>Previous</span>
      </button>

      <div className="nav-center">
        <div className="nav-title">{screenMeta[index].title}</div>
        <div className="dots" role="tablist" aria-label="Screens">
          {screenMeta.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === index}
              aria-label={`Screen ${i + 1}: ${s.title}`}
              className={`dot ${i === index ? 'current' : ''} ${visited.includes(i) && i !== index ? 'done' : ''}`}
              disabled={i > maxUnlocked}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>

      {last ? (
        <button className="nav-btn nav-btn--next" onClick={() => { sfx.nav(); goTo(0, { force: true }); }} aria-label="Start over">
          <span>Replay</span> <RotateCcw size={18} />
        </button>
      ) : (
        <button className="nav-btn nav-btn--next" onClick={() => { sfx.nav(); next(); }} aria-label="Next screen">
          <span>Next</span> <ChevronRight size={20} />
        </button>
      )}
    </footer>
  );
}
