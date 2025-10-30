import React, { useEffect, useState } from 'react';
import yaml from 'js-yaml';

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const [data, setData] = useState<any | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadFile = async () => {
      try {
        const res = await fetch(filePath);
        if (!res.ok) throw new Error(`Failed to load file: ${res.statusText}`);
        const text = await res.text();
        const parsed = yaml.load(text);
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
    <div style={{ background: '#111', color: '#0f0', padding: '1rem' }}>
      <h3>✅ Parsed Arazzo Workflow</h3>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

export default ArazzoViewer;
