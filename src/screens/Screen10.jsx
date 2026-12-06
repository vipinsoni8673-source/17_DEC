import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { sfx } from '../utils/audio';
import { burst } from '../utils/confetti';
import './Screen10.css';

export default function Screen10() {
  const { quiz } = siteConfig;
  const [step, setStep] = useState(0); // 0..questions.length
  const [scores, setScores] = useState({ heart: 0, bold: 0, dreamer: 0, sparkle: 0 });
  const [reaction, setReaction] = useState('');

  const choose = (type) => {
    sfx.click();
    const nextScores = { ...scores, [type]: (scores[type] || 0) + 1 };
    setScores(nextScores);
    setReaction(quiz.reactions[step % quiz.reactions.length]);
    setTimeout(() => {
      if (step + 1 === quiz.questions.length) {
        sfx.win();
        burst({ x: 0.5, y: 0.55 });
      }
      setStep((s) => s + 1);
    }, 360);
  };

  const reset = () => {
    sfx.click();
    setStep(0);
    setScores({ heart: 0, bold: 0, dreamer: 0, sparkle: 0 });
    setReaction('');
  };

  const done = step >= quiz.questions.length;
  const winnerKey = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  const result = quiz.results[winnerKey];
  const currentQ = quiz.questions[step];

  return (
    <div className="screen-inner s10">
      <div className="screen-head">
        <div className="eyebrow">Screen 10</div>
        <h2 className="screen-title">How Well Do You Know <span className="gradient-text">Yourself?</span></h2>
        <p className="screen-sub">{quiz.intro}</p>
      </div>

      <div className="s10-card glass">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={step}
              className="s10-qwrap"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
            >
              <div className="s10-top">
                <span className="pill">Question {step + 1} / {quiz.questions.length}</span>
                {reaction && <span className="s10-react">{reaction}</span>}
              </div>
              <div className="s10-bar"><div style={{ width: `${((step + 1) / quiz.questions.length) * 100}%` }} /></div>
              <h3 className="s10-q">{currentQ.q}</h3>
              <div className="s10-opts">
                {currentQ.options.map((o, i) => (
                  <motion.button
                    key={i}
                    className="s10-opt"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => choose(o.type)}
                  >
                    <span className="s10-letter">{String.fromCharCode(65 + i)}</span>
                    <span>{o.text}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              className="s10-res"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            >
              <div className="s10-emoji">{result.emoji}</div>
              <div className="eyebrow">Your star type</div>
              <h3 className="s10-res-title gradient-text">{result.title}</h3>
              <p className="s10-res-text">{result.text}</p>
              <p className="s10-twist">{quiz.plotTwist}</p>
              <button className="btn btn--small" onClick={reset}><RotateCcw size={15} /> Play again</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
