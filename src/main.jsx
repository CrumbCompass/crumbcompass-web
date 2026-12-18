import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/main.css';
import { startErrorMonitoring } from './monitoring';

// Performance optimization: Disable React StrictMode in production
const StrictModeWrapper = import.meta.env.PROD 
  ? React.Fragment
  : React.StrictMode;

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictModeWrapper>
    <App />
  </StrictModeWrapper>
);

startErrorMonitoring();
