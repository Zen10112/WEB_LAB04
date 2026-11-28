import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import GalleryApp from './GalleryApp.jsx';
import './gallery.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Missing React root element');
}

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <GalleryApp />
    </BrowserRouter>
  </StrictMode>,
);
