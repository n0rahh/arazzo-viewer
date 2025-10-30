import React, { useEffect, useState } from 'react';
import yaml from 'js-yaml';

type ArazzoFile = {
  arazzo: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  workflows: Array<{
    workflowId: string;
    summary: string;
    description: string;
    steps: Array<{
      stepId: string;
      operationId: string;
    }>;
  }>;
};

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const [data, setData] = useState<ArazzoFile | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadFile = async () => {
      try {
        const res = await fetch(filePath);
        if (!res.ok) throw new Error(`Failed to load file: ${res.statusText}`);
        const text = await res.text();
        const parsed = yaml.load(text) as ArazzoFile;
        setData(parsed);
      } catch (err) {
        setError(err as Error);
      }
    };
    loadFile();
  }, [filePath]);

  if (error) return <div style={{ color: 'red' }}>Error: {error.message}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div>
    <h3>{data.info.title}</h3>
    <p>Version: {data.arazzo}</p>
    <ul>
      {data.workflows.map(workflow => (
        <li key={workflow.workflowId}>
          <strong>{workflow.summary}</strong>
          <p>{workflow.steps?.map(step => step.operationId).join(', ')}</p>
        </li>
      ))}
    </ul>
  </div>
  );
};

export default ArazzoViewer;
