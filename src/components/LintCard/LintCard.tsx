import React from 'react';
import styles from './LintCard.module.scss';

const LintCard: React.FC<{ message: string; type: 'error' | 'warning' }> = ({ message, type }) => (
  <div className={`${styles.lintCard} ${styles[type]}`}>
    {message}
  </div>
);

export default LintCard;
