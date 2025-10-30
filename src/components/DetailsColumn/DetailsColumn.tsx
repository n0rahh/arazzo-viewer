import React from 'react';
import styles from './DetailsColumn.module.scss';

const DetailsColumn: React.FC<{ workflow?: any }> = ({ workflow }) => (
  <div className={styles.column}>
    <h3>Workflow Details</h3>
    {workflow ? (
      <>
        <h4>Inputs:</h4>
        <pre>{JSON.stringify(workflow.inputs ?? '-', null, 2)}</pre>
        <h4>Outputs:</h4>
        <pre>{JSON.stringify(workflow.outputs ?? '-', null, 2)}</pre>
      </>
    ) : (
      <p>No workflow selected</p>
    )}
  </div>
);

export default DetailsColumn;
