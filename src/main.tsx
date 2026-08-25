import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import StartupContainer from './StartupContainer.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StartupContainer />
  </StrictMode>,
);
