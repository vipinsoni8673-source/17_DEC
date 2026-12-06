import { AnimatePresence, motion } from 'framer-motion';

/**
 * Reusable glass popup.
 * actions: [{ label, onClick, variant: 'primary' | 'ghost' }]
 */
export default function PopupModal({ open, icon, title, text, actions = [], onClose, children, wide = false }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={() => onClose?.()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : 'Popup'}
            className={`modal glass ${wide ? 'modal--wide' : ''}`}
            initial={{ opacity: 0, scale: 0.8, y: 40, rotateX: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="modal-glow" />
            {icon && <div className="modal-icon">{icon}</div>}
            {title && <h2 className="modal-title">{title}</h2>}
            {text && <p className="modal-text">{text}</p>}
            {children}
            {actions.length > 0 && (
              <div className="modal-actions">
                {actions.map((a) => (
                  <button key={a.label} className={`btn ${a.variant === 'ghost' ? 'btn--ghost' : ''}`} onClick={a.onClick}>
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
