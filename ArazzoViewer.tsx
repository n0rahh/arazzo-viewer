import React from 'react';
import { useArazzo } from './useArazzo';

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const { data, lintErrors, bundle, loading, error } = useArazzo(filePath);

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error.message}</div>;

  return (
    <div>
      <h3>{data?.info?.title || 'Untitled'}</h3>
      <p>Version: {data?.info?.version || '-'}</p>

      {lintErrors && lintErrors.length > 0 && (
        <div style={{ color: 'orange' }}>
          <h4>Lint issues:</h4>
          <ul>
            {lintErrors.map((e, i) => (
              <li key={i}>{e.message} {e.line && `(line: ${e.line})`}</li>
            ))}
          </ul>
        </div>
      )}

      <h4>Workflows:</h4>
      <ul>
        {data?.workflows?.map((w: any) => (
          <li key={w.workflowId}>
            <strong>{w.summary}</strong>
            <p>{w.steps?.map((s: any) => s.operationId).join(', ')}</p>
          </li>
        ))}
      </ul>

      <h4>Bundled spec:</h4>
      <pre style={{ background: '#eee', padding: '1rem' }}>
        {Object.keys(bundle || {}).join(', ')}
      </pre>
    </div>
  );
};

export default ArazzoViewer;
