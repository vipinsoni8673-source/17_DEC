import { motion } from 'framer-motion';
import { useApp, TOTAL } from '../context/AppContext';

export default function ProgressBar() {
  const { index } = useApp();
  return (
    <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={index + 1}>
      <motion.div className="progress-fill" animate={{ width: `${((index + 1) / TOTAL) * 100}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }}>
        <span className="progress-spark" />
      </motion.div>
    </div>
  );
}
