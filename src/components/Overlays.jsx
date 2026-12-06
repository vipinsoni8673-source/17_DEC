import { AnimatePresence, motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import PopupModal from './PopupModal';
import { useApp } from '../context/AppContext';
import { siteConfig } from '../config/siteConfig';

export function Toast() {
  const { toast } = useApp();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div key={toast.id} className="toast" initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} role="status">
          {toast.message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SecretMessage() {
  const { secretOpen, setSecretOpen } = useApp();
  const s = siteConfig.secretMessage;
  return (
    <PopupModal
      open={secretOpen}
      icon={<Lock size={32} />}
      title={s.title}
      text={s.text}
      onClose={() => setSecretOpen(false)}
      actions={[{ label: 'Close with a smile 💖', onClick: () => setSecretOpen(false) }]}
    />
  );
}
