import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  // StrictMode is temporarily removed to prevent double-invokation issues with 
  // some drag-and-drop libraries in development, though hello-pangea handles it well.
  // Keeping it for best practices, but be aware of double logging.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);