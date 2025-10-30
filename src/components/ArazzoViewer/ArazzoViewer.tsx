import React, { useState, useEffect } from 'react';
import styles from './ArazzoViewer.module.scss';
import { useArazzo } from '../../hooks/useArazzo';
import {WorkflowsColumn} from '../WorkflowsColumn';
import {StepsColumn} from '../StepsColumn';
import {DetailsColumn} from '../DetailsColumn';

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const { data, lintErrors, loading, error } = useArazzo(filePath);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<{ [stepId: string]: boolean }>({});

  useEffect(() => {
    if (data?.workflows?.length) {
      setSelectedWorkflow(data.workflows[0]);
    }
  }, [data]);

  if (loading) return <div className={styles.loader}>Loading...</div>;
  if (error) return <div className={styles.error}>Error: {error.message}</div>;

  return (
    <div className={styles.container}>
      <WorkflowsColumn
        workflows={data?.workflows}
        lintErrors={lintErrors}
        selectedWorkflow={selectedWorkflow}
        onSelectWorkflow={setSelectedWorkflow}
      />
      <StepsColumn
        steps={selectedWorkflow?.steps}
        expandedSteps={expandedSteps}
        onToggleStep={(id) => setExpandedSteps(p => ({ ...p, [id]: !p[id] }))}
      />
      <DetailsColumn workflow={selectedWorkflow} />
    </div>
  );
};

export default ArazzoViewer;
