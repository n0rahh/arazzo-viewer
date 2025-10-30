import React, { useEffect, useState } from 'react';
import { useArazzo } from './useArazzo';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

const Container = styled.div`
  display: flex;
  gap: 1rem;
  padding: 1rem;
  font-family: sans-serif;
  background: #f4f6f8;
  height: 100vh;
  box-sizing: border-box;
`;

const Column = styled.div`
  flex: 1;
  background: #fff;
  border-radius: 10px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  overflow-y: auto;
`;

const WorkflowItem = styled.div<{ selected?: boolean }>`
  padding: 0.8rem;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  background: ${({ selected }) => (selected ? '#e0f7fa' : '#fefefe')};
  cursor: pointer;
  transition: background 0.2s;
  &:hover { background: #b2ebf2; }
`;

const StepItem = styled(motion.div)`
  padding: 0.6rem;
  margin-bottom: 0.5rem;
  border-radius: 6px;
  background: #f9f9f9;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
`;

const ToggleButton = styled.button`
  border: none;
  background: none;
  color: #00796b;
  cursor: pointer;
  margin-top: 0.2rem;
`;

const LintCard = styled.div<{ type: 'error' | 'warning' }>`
  background: ${({ type }) => (type === 'error' ? '#ffebee' : '#fff3e0')};
  color: ${({ type }) => (type === 'error' ? '#c62828' : '#ef6c00')};
  border-radius: 6px;
  padding: 0.6rem;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
`;

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const { data, lintErrors, loading, error, bundle } = useArazzo(filePath);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<{ [stepId: string]: boolean }>({});

  const toggleStep = (stepId: string) => {
    setExpandedSteps(prev => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  useEffect(() => {
    if (data?.workflows && data.workflows.length > 0) {
      setSelectedWorkflow(data.workflows[0]);
    }
  }, [data]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error.message}</div>;

  return (
    <Container>
      {/* Column 1: Workflows + Lint */}
      <Column>
        <h3>Workflows</h3>
        {lintErrors && lintErrors.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <h4>Lint Warnings / Errors</h4>
            {lintErrors.map((e, i) => (
              <LintCard key={i} type={e.message.includes('error') ? 'error' : 'warning'}>
                {e.message} {e.line && `(line: ${e.line})`}
              </LintCard>
            ))}
          </div>
        )}
        {data?.workflows?.map((wf: any) => (
          <WorkflowItem
            key={wf.workflowId}
            selected={selectedWorkflow?.workflowId === wf.workflowId}
            onClick={() => setSelectedWorkflow(wf)}
          >
            <strong>{wf.summary}</strong>
            <p style={{ fontSize: 12, color: '#666' }}>{wf.description}</p>
          </WorkflowItem>
        ))}
      </Column>

      {/* Column 2: Steps */}
      <Column>
        <h3>Steps</h3>
        {selectedWorkflow?.steps?.map((step: any) => (
          <StepItem
            key={step.stepId}
            layout
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
          >
            <strong>{step.stepId} ({step.operationId || '-'})</strong>
            <p style={{ fontSize: 12 }}>{step.description}</p>
            <ToggleButton onClick={() => toggleStep(step.stepId)}>
              {expandedSteps[step.stepId] ? 'Hide Details' : 'Show Details'}
            </ToggleButton>
            <AnimatePresence>
              {expandedSteps[step.stepId] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden', marginTop: 8 }}
                >
                 <h5>Parameters:</h5>
                  <pre style={{ background: '#eee', padding: '0.5rem', borderRadius: 4 }}>
                    {step.parameters && step.parameters.length > 0
                      ? JSON.stringify(step.parameters, null, 2)
                      : '-'}
                  </pre>
                  <h5>Outputs:</h5>
                  <pre style={{ background: '#eee', padding: '0.5rem', borderRadius: 4 }}>
                    {JSON.stringify(step.outputs, null, 2)}
                  </pre>
                </motion.div>
              )}
            </AnimatePresence>
          </StepItem>
        ))}
      </Column>

      {/* Column 3: Workflow Details */}
      <Column>
        <h3>Workflow Details</h3>
        {selectedWorkflow && (
          <>
            <h4>Inputs:</h4>
            <pre style={{ background: '#eee', padding: '0.5rem', borderRadius: 4 }}>
              {JSON.stringify(selectedWorkflow.inputs, null, 2)}
            </pre>
            <h4>Outputs:</h4>
            <pre style={{ background: '#eee', padding: '0.5rem', borderRadius: 4 }}>
              {JSON.stringify(selectedWorkflow.outputs, null, 2)}
            </pre>
          </>
        )}
      </Column>
    </Container>
  );
};

export default ArazzoViewer;