import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Typewriter letter. Reserves its final height up front (invisible ghost text) so nothing jumps.
 * Props: paragraphs[], speed (ms/char), start, onDone, pause (ms at paragraph breaks), className, skippable
 */
export default function LetterAnimation({ paragraphs, speed = 30, start = true, onDone, pause = 500, className = '', skippable = true }) {
  const full = useMemo(() => paragraphs.join('\n'), [paragraphs]);
  const [n, setN] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const done = n >= full.length;

  useEffect(() => {
    if (!start || done) return undefined;
    const prevCh = full[n - 1];
    let delay = speed * (0.6 + Math.random() * 0.8);
    if (prevCh === '\n') delay = pause;
    else if (prevCh && '.!?'.includes(prevCh)) delay += speed * 6;
    else if (prevCh && ',;—'.includes(prevCh)) delay += speed * 2.5;
    const t = setTimeout(() => setN((v) => v + 1), delay);
    return () => clearTimeout(t);
  }, [n, start, done, full, speed, pause]);

  useEffect(() => {
    if (done && start) doneRef.current?.();
  }, [done, start]);

  const typed = full.slice(0, n).split('\n');
  const ghost = full.split('\n');

  return (
    <div className={`letter-anim ${className}`}>
      <div className="letter-ghost" aria-hidden="true">
        {ghost.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="letter-typed" aria-label={full}>
        {typed.map((p, i) => (
          <p key={i}>
            {p}
            {i === typed.length - 1 && !done && <span className="caret" />}
          </p>
        ))}
      </div>
      {skippable && !done && start && (
        <button className="skip-btn" onClick={() => setN(full.length)}>Skip typing »</button>
      )}
    </div>
  );
}
