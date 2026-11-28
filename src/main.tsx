import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles/theme-01.css';
import './styles/theme-02.css';
import './styles/theme-03.css';
import './styles/theme-04.css';
import './styles/theme-05.css';
import './styles/theme-06.css';

registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
);
