import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
// Opt-in 3D town preview (?town=3d). The Phaser prototype stays the default; Three.js loads only when asked for.
const Town3D = lazy(() => import('./town3d/Town3D'));
const wants3d = new URLSearchParams(window.location.search).get('town') === '3d';
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{wants3d ? <Suspense fallback={null}><Town3D /></Suspense> : <App />}</React.StrictMode>
);
