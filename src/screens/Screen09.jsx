import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, Disc3 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useApp } from '../context/AppContext';
import './Screen09.css';

const fmt = (sec) => {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

export default function Screen09() {
  const { playlist } = siteConfig;
  const { setBgHold } = useApp();
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [times, setTimes] = useState({ cur: 0, dur: 0 });
  const audioRef = useRef(null);

  const current = playlist[track];

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlaying(false);
    setBgHold(false);
  };

  useEffect(() => () => {
    if (audioRef.current) audioRef.current.pause();
    setBgHold(false);
  }, [setBgHold]);

  const playTrack = (idx) => {
    const item = playlist[idx];
    const el = audioRef.current;
    if (!el || !item?.src) return;
    setTrack(idx);
    setBgHold(true);
    if (el.getAttribute('data-src') !== item.src) {
      el.src = item.src;
      el.setAttribute('data-src', item.src);
      el.currentTime = 0;
      setProgress(0);
    }
    el.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        setBgHold(false);
      });
  };

  const togglePlay = () => {
    if (playing) stopAll();
    else playTrack(track);
  };

  const prevTrack = () => {
    const nextIdx = (track - 1 + playlist.length) % playlist.length;
    if (playing) playTrack(nextIdx);
    else { setTrack(nextIdx); setProgress(0); setTimes({ cur: 0, dur: 0 }); }
  };

  const nextTrack = () => {
    const nextIdx = (track + 1) % playlist.length;
    if (playing) playTrack(nextIdx);
    else { setTrack(nextIdx); setProgress(0); setTimes({ cur: 0, dur: 0 }); }
  };

  const seek = (e) => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.currentTime = ratio * el.duration;
    setProgress(ratio * 100);
  };

  return (
    <div className="screen-inner s09">
      <div className="screen-head">
        <div className="eyebrow">Screen 09</div>
        <h2 className="screen-title">Our Little <span className="gradient-text">Playlist</span></h2>
        <p className="screen-sub">Your {playlist.length} special songs — press play whenever you feel like vibing 🎵</p>
      </div>

      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) {
            setProgress((el.currentTime / el.duration) * 100);
            setTimes({ cur: el.currentTime, dur: el.duration });
          }
        }}
        onEnded={() => nextTrack()}
      />

      <div className="s09-layout">
        <div className="s09-player glass">
          <div className={`s09-viz ${playing ? 'on' : ''}`}>
            <div className="s09-bars" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} style={{ '--a': `${i * 15}deg`, animationDelay: `${(i % 6) * 0.12}s` }} />
              ))}
            </div>
            <div className={`s09-vinyl ${playing ? 'spin' : ''}`}>
              <div className="s09-grooves" />
              <div className="s09-center">
                <Disc3 size={28} />
              </div>
            </div>
          </div>

          <div className="s09-info">
            <span className="pill">{current.mood}</span>
            <h3>{current.title}</h3>
            <p className="s09-artist">{current.artist}</p>
            <p className="s09-note">“{current.note}”</p>
          </div>

          <div className="s09-bar" onClick={seek} role="slider" aria-label="Seek track" aria-valuenow={Math.round(progress)} style={{ cursor: 'pointer' }}>
            <div style={{ width: `${progress}%` }} />
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-dim)', marginTop: '-8px' }}>
            <span>{fmt(times.cur)}</span>
            <span>{fmt(times.dur)}</span>
          </div>

          <div className="s09-controls">
            <button className="icon-btn" onClick={prevTrack} aria-label="Previous track"><SkipBack size={20} /></button>
            <motion.button className="s09-play" whileTap={{ scale: 0.92 }} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: 3 }} />}
            </motion.button>
            <button className="icon-btn" onClick={nextTrack} aria-label="Next track"><SkipForward size={20} /></button>
          </div>
        </div>

        <div className="s09-tracks glass">
          {playlist.map((item, i) => (
            <button
              key={i}
              className={`s09-row ${i === track ? 'active' : ''}`}
              onClick={() => playTrack(i)}
            >
              <span className="s09-idx">{i === track && playing ? '♫' : `0${i + 1}`}</span>
              <span className="s09-meta">
                <strong>{item.title}</strong>
                <small>{item.artist} · {item.note}</small>
              </span>
              <span className="s09-tag">MP3</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
