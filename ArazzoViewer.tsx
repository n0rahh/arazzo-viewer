import React, { useEffect, useState } from 'react';

const ArazzoViewer: React.FC<{ filePath: string }> = ({ filePath }) => {
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadFile = async () => {
      try {
        const res = await fetch(filePath);
        if (!res.ok) throw new Error(`Failed to load file: ${res.statusText}`);
        const text = await res.text();
        setContent(text);
      } catch (err) {
        setError(err as Error);
      }
    };
    loadFile();
  }, [filePath]);

  if (error) return <div style={{ color: 'red' }}>Error: {error.message}</div>;
  if (!content) return <div>Loading...</div>;

  return (
    <pre style={{ background: '#111', color: '#0f0', padding: '1rem' }}>
      {content}
    </pre>
  );
};

export default ArazzoViewer;