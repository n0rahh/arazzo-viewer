import React from 'react';
import styles from './WorkflowsColumn.module.scss';
import {LintCard} from '../LintCard';

interface Props {
  workflows?: any[];
  lintErrors?: any[];
  selectedWorkflow: any;
  onSelectWorkflow: (wf: any) => void;
}

const WorkflowsColumn: React.FC<Props> = ({
  workflows = [],
  lintErrors = [],
  selectedWorkflow,
  onSelectWorkflow
}) => (
  <div className={styles.column}>
    <h3>Workflows</h3>

    {lintErrors?.length > 0 && (
      <div className={styles.lintSection}>
        <h4>Lint Warnings / Errors</h4>
        {lintErrors.map((e, i) => (
          <LintCard key={i} message={e.message} type={e.message.includes('error') ? 'error' : 'warning'} />
        ))}
      </div>
    )}

    {workflows.map((wf) => (
      <div
        key={wf.workflowId}
        className={`${styles.workflowItem} ${selectedWorkflow?.workflowId === wf.workflowId ? styles.selected : ''}`}
        onClick={() => onSelectWorkflow(wf)}
      >
        <strong>{wf.summary}</strong>
        <p>{wf.description}</p>
      </div>
    ))}
  </div>
);

export default WorkflowsColumn;
