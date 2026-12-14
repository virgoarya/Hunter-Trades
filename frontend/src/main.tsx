console.log("main.tsx loaded");
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

import './styles/tokens.css';
import './styles/reset.css';
import './styles.css';
import { AuthProvider } from './contexts/AuthContext';

// Handle token from URL (set by backend after Discord OAuth)
const params = new URLSearchParams(window.location.search);
const urlToken = params.get('token');
if (urlToken) {
  localStorage.setItem('ht_token', urlToken);
  window.history.replaceState({}, '', window.location.pathname);
}

console.log("About to render root");

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);