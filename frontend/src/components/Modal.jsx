import appStyles from '../App.module.css';
import styles from './Modal.module.css';

export default function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      {/* Wir nutzen appStyles.panel für den bekannten Neon-Rahmen */}
      <div className={`${appStyles.panel} ${styles.modalWrapper}`}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>
        {children}
      </div>
    </div>
  );
}