import { createRoot } from 'react-dom/client';
import { ArazzoViewer } from '../..';

const App = () => {
  return (
    <div style={{ padding: 20 }}>
      <h2>Arazzo Viewer Demo</h2>
      <ArazzoViewer filePath="../sample.arazzo.yaml" />
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
