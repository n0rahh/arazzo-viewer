import React from 'react';
import styles from './StepsColumn.module.scss';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  steps?: any[];
  expandedSteps: { [id: string]: boolean };
  onToggleStep: (id: string) => void;
}

const StepsColumn: React.FC<Props> = ({ steps = [], expandedSteps, onToggleStep }) => (
  <div className={styles.column}>
    <h3>Steps</h3>
    {steps.map((step) => (
      <motion.div
        key={step.stepId}
        layout
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        className={styles.stepItem}
      >
        <strong>{step.stepId} ({step.operationId || '-'})</strong>
        <p>{step.description}</p>
        <button className={styles.toggleButton} onClick={() => onToggleStep(step.stepId)}>
          {expandedSteps[step.stepId] ? 'Hide Details' : 'Show Details'}
        </button>

        <AnimatePresence>
          {expandedSteps[step.stepId] && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={styles.stepDetails}
            >
              <h5>Parameters:</h5>
              <pre>{JSON.stringify(step.parameters ?? '-', null, 2)}</pre>
              <h5>Outputs:</h5>
              <pre>{JSON.stringify(step.outputs ?? '-', null, 2)}</pre>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    ))}
  </div>
);

export default StepsColumn;
