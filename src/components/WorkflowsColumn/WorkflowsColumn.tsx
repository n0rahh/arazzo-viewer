import React from 'react';
import styles from './WorkflowsColumn.module.scss';
import {LintCard} from '../LintCard';
import { LintError } from '../../hooks/useArazzo';

interface Props {
  workflows?: any[];
  lintErrors?: LintError[] | null;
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

    {lintErrors?.length ? (
      <div className={styles.lintSection}>
        <h4>Lint Warnings / Errors</h4>
        {lintErrors.map((e, i) => (
          <LintCard key={i} message={e.message} type={e.message.includes('error') ? 'error' : 'warning'} />
        ))}
      </div>
    ) : null}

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
