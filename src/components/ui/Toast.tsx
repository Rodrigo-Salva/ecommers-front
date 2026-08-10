'use client';

import React, { useEffect, useState } from 'react';
import styles from './Toast.module.css';
import { XCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { NotificationType } from '@/context/NotificationContext';

interface ToastProps {
  message: string;
  type: NotificationType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsClosing(true);
    }, 3700); // Start exit animation before context removes it
    return () => clearTimeout(timer);
  }, []);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className={styles.icon} size={20} />;
      case 'error':
        return <XCircle className={styles.icon} size={20} />;
      case 'warning':
        return <AlertTriangle className={styles.icon} size={20} />;
      case 'info':
      default:
        return <Info className={styles.icon} size={20} />;
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 300); // Wait for animation
  };

  return (
    <div className={`${styles.toast} ${styles[type]} ${isClosing ? styles.closing : ''}`}>
      <div className={styles.iconContainer}>{getIcon()}</div>
      <div className={styles.message}>{message}</div>
      <button onClick={handleClose} className={styles.closeButton}>
        <X size={16} />
      </button>
      <div className={styles.progressBar} />
    </div>
  );
};

export default Toast;
