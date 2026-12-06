import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Grid, Orbit, Pause, Play, RefreshCw, RotateCcw, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { load, save } from '../utils/storage';
import { fileToSmallDataUrl, placeholderImage } from '../utils/helpers';
import { sfx } from '../utils/audio';
import { useApp } from '../context/AppContext';
import './MemoryGallery.css';

const TILTS = [-5, 4, -3, 6, -6, 3, -4, 5];

/** 3D Interactive Spotlight Carousel + Polaroid Corkboard with 3D flip-over secret notes. */
export default function MemoryGallery() {
  const { photos } = siteConfig;
  const { showToast } = useApp();
  const [mode, setMode] = useState('orbit'); // 'orbit' | 'board'
  const [focus, setFocus] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [overrides, setOverrides] = useState(() => load('photos', {}));
  const [failed, setFailed] = useState({});
  const [sel, setSel] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const fileRef = useRef(null);
  const target = useRef(0);

  const [stepPx, setStepPx] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 540 ? 112 : typeof window !== 'undefined' && window.innerWidth < 900 ? 150 : 185));

  useEffect(() => {
    const onResize = () => {
      setStepPx(window.innerWidth < 540 ? 112 : window.innerWidth < 900 ? 150 : 185);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (mode !== 'orbit' || !autoPlay || sel !== null) return undefined;
    const t = setInterval(() => setFocus((f) => (f + 1) % photos.length), 3600);
    return () => clearInterval(t);
  }, [mode, autoPlay, sel, photos.length]);

  const srcFor = (i) => overrides[i] || (!failed[i] && photos[i].src) || placeholderImage(i);
  const isReal = (i) => !!overrides[i] || (photos[i].src && !failed[i]);

  const openModal = (i) => { sfx.click(); setFlipped(false); setSel(i); };
  const pickFor = (i) => { target.current = i; sfx.click(); fileRef.current?.click(); };
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const url = await fileToSmallDataUrl(file);
      const next = { ...overrides, [target.current]: url };
      setOverrides(next);
      if (!save('photos', next)) showToast('Photo added for this session (browser storage is full).');
      else showToast('📸 Photo added — it will stay on this device.');
      sfx.sparkle();
    } catch {
      showToast('Sorry, that image could not be read. Try another one.');
    }
  };
  const reset = (i) => {
    const next = { ...overrides };
    delete next[i];
    setOverrides(next);
    save('photos', next);
    sfx.click();
  };

  const stepFocus = (d) => {
    sfx.click();
    setAutoPlay(false);
    setFocus((f) => (f + d + photos.length) % photos.length);
  };

  const offsetFor = (i) => {
    let diff = i - focus;
    const half = photos.length / 2;
    if (diff > half) diff -= photos.length;
    if (diff < -half) diff += photos.length;
    return diff;
  };

  return (
    <div className="screen-inner s06">
      <div className="screen-head">
        <div className="eyebrow">Screen 06</div>
        <h2 className="screen-title">Little <span className="gradient-text">Moments</span></h2>
        <p className="screen-sub">Explore in 3D Spotlight or Polaroid Board — tap any photo to flip it for a secret note.</p>
      </div>

      <div className="s06-modebar">
        <button className={`pill s06-tab ${mode === 'orbit' ? 'on' : ''}`} onClick={() => { sfx.click(); setMode('orbit'); }}>
          <Orbit size={15} /> 3D Spotlight
        </button>
        <button className={`pill s06-tab ${mode === 'board' ? 'on' : ''}`} onClick={() => { sfx.click(); setMode('board'); }}>
          <Grid size={15} /> Polaroid Wall
        </button>
        {mode === 'orbit' && (
          <button className="pill s06-tab" onClick={() => { sfx.click(); setAutoPlay((a) => !a); }}>
            {autoPlay ? <Pause size={14} /> : <Play size={14} />} {autoPlay ? 'Auto' : 'Paused'}
          </button>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />

      {mode === 'orbit' ? (
        <div className="s06-orbit-wrap" data-noswipe>
          <div className="s06-stage">
            {photos.map((p, i) => {
              const off = offsetFor(i);
              const abs = Math.abs(off);
              const visible = abs <= 2;
              return (
                <motion.div
                  key={i}
                  className={`s06-slide ${off === 0 ? 'center' : ''}`}
                  animate={{
                    x: off * stepPx,
                    scale: off === 0 ? 1 : abs === 1 ? 0.8 : 0.62,
                    rotateY: off * -26,
                    zIndex: 10 - abs,
                    opacity: visible ? (off === 0 ? 1 : abs === 1 ? 0.72 : 0.35) : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                  style={{ pointerEvents: visible ? 'auto' : 'none' }}
                  onClick={() => (off === 0 ? openModal(i) : setFocus(i))}
                >
                  <div className="s06-slide-frame">
                    <img src={srcFor(i)} alt={p.caption} onError={() => setFailed((f) => ({ ...f, [i]: true }))} />
                    <span className="s06-sheen" aria-hidden="true" />
                    <div className="s06-slide-cap">
                      <strong>{p.caption}</strong>
                      <span>{p.date}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="s06-orbit-nav">
            <button className="icon-btn glass" onClick={() => stepFocus(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
            <button className="btn btn--small" onClick={() => openModal(focus)}>Open &amp; flip note ✍️</button>
            <button className="icon-btn glass" onClick={() => stepFocus(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
          </div>
        </div>
      ) : (
        <div className="s06-board">
          {photos.map((p, i) => (
            <motion.figure
              key={i}
              className="s06-polaroid"
              style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` }}
              initial={{ opacity: 0, y: -60, rotate: TILTS[i % TILTS.length] * 2 }}
              animate={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] }}
              transition={{ delay: 0.08 + i * 0.07, type: 'spring', stiffness: 120, damping: 14 }}
              whileHover={{ y: -10, rotate: 0, scale: 1.05, zIndex: 5 }}
            >
              <span className="s06-tape" />
              <button className="s06-photo" onClick={() => openModal(i)} aria-label={`Open photo: ${p.caption}`}>
                <img src={srcFor(i)} alt={p.caption} loading="lazy" onError={() => setFailed((f) => ({ ...f, [i]: true }))} />
                <span className="s06-sheen" aria-hidden="true" />
              </button>
              <figcaption>
                <span className="s06-cap">{p.caption}</span>
                <span className="s06-date">{p.date}</span>
              </figcaption>
              <button className="s06-cam" onClick={() => pickFor(i)} aria-label="Replace this photo" title="Replace photo"><Camera size={15} /></button>
            </motion.figure>
          ))}
        </div>
      )}

      <AnimatePresence>
        {sel !== null && (
          <motion.div className="s06-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)}>
            <motion.div
              className="s06-flip-stage"
              initial={{ scale: 0.7, rotate: -6 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 16 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`s06-flipper ${flipped ? 'flipped' : ''}`}>
                <div className="s06-big s06-big-front">
                  <button className="s06-close" onClick={() => setSel(null)} aria-label="Close"><X size={18} /></button>
                  <img src={srcFor(sel)} alt={photos[sel].caption} />
                  <div className="s06-big-cap">
                    <strong>{photos[sel].caption}</strong>
                    <span>{photos[sel].date}</span>
                  </div>
                  <div className="s06-big-actions">
                    <button className="btn btn--small" onClick={() => { sfx.sparkle(); setFlipped(true); }}>
                      <RefreshCw size={14} /> Flip for note ✍️
                    </button>
                    <button className="btn btn--small btn--ghost" onClick={() => pickFor(sel)}><Camera size={15} /> Replace</button>
                    {overrides[sel] && <button className="btn btn--small btn--ghost" onClick={() => reset(sel)}><RotateCcw size={15} /> Reset</button>}
                  </div>
                  {!isReal(sel) && <p className="s06-note">Placeholder — add a real memory ✨</p>}
                </div>

                <div className="s06-big s06-big-back">
                  <button className="s06-close" onClick={() => setSel(null)} aria-label="Close"><X size={18} /></button>
                  <div className="s06-back-paper">
                    <span className="s06-back-tag">✦ BACK OF THE PHOTO ✦</span>
                    <h4>{photos[sel].caption}</h4>
                    <p className="s06-back-hand">{photos[sel].backNote || 'A little moment worth keeping forever. 💖'}</p>
                    <span className="s06-back-date">{photos[sel].date}</span>
                  </div>
                  <div className="s06-big-actions">
                    <button className="btn btn--small" onClick={() => { sfx.click(); setFlipped(false); }}>
                      <RefreshCw size={14} /> Flip back to photo
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
