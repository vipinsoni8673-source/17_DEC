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
  const { musicOn, setMusicOn, bgHold, trackIndex, trackProgress, trackTimes, playTrack, seekTrack } = useApp();

  const playing = musicOn && !bgHold;
  const current = playlist[trackIndex] || playlist[0];

  const togglePlay = () => {
    if (playing) setMusicOn(false);
    else setMusicOn(true);
  };

  const prevTrack = () => playTrack(trackIndex - 1);
  const nextTrack = () => playTrack(trackIndex + 1);

  const seek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    seekTrack((e.clientX - rect.left) / rect.width);
  };

  return (
    <div className="screen-inner s09">
      <div className="screen-head">
        <div className="eyebrow">Screen 09</div>
        <h2 className="screen-title">Our Little <span className="gradient-text">Playlist</span></h2>
        <p className="screen-sub">Your {playlist.length} special songs — tap any song to switch right away, and it keeps playing as you explore 🎵</p>
      </div>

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

          <div className="s09-bar" onClick={seek} role="slider" aria-label="Seek track" aria-valuenow={Math.round(trackProgress)} style={{ cursor: 'pointer' }}>
            <div style={{ width: `${trackProgress}%` }} />
          </div>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-dim)', marginTop: '-8px' }}>
            <span>{fmt(trackTimes.cur)}</span>
            <span>{fmt(trackTimes.dur)}</span>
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
              className={`s09-row ${i === trackIndex ? 'active' : ''}`}
              onClick={() => playTrack(i)}
            >
              <span className="s09-idx">{i === trackIndex && playing ? '♫' : `0${i + 1}`}</span>
              <span className="s09-meta">
                <strong>{item.title}</strong>
                <small>{item.artist} · {item.note}</small>
              </span>
              <span className="s09-tag">{i === trackIndex && playing ? 'Playing' : 'Play'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
